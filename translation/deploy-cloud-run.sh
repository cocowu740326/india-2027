#!/usr/bin/env bash
set -euo pipefail

project="${1:?Supply the Google Cloud project ID}"
region=us-west1
service=india-trip-translate
runtime="trip-translator@$project.iam.gserviceaccount.com"
build_name=trip-translator-builder
build="$build_name@$project.iam.gserviceaccount.com"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

cat > "$work/requirements.txt" <<'DEPS'
Flask>=3.1,<4
gunicorn>=23,<24
google-cloud-firestore>=2.20,<3
google-cloud-translate>=3.20,<4
google-cloud-texttospeech>=2.20,<3
DEPS

cat > "$work/Procfile" <<'PROC'
web: gunicorn --bind :$PORT --workers 1 --threads 8 main:app
PROC

cat > "$work/main.py" <<'PY'
import os
from datetime import datetime
from zoneinfo import ZoneInfo

from flask import Flask, Response, jsonify, request
from google.cloud import firestore, texttospeech, translate_v3

PROJECT = os.environ["TRANSLATION_PROJECT"]
ORIGIN = "https://cocowu740326.github.io"
MONTHLY_LIMIT = 490_000
SPEECH_MONTHLY_LIMIT = 490_000
VOICES = {
    "zh-TW": ("cmn-TW", "cmn-TW-Standard-B"),
    "en": ("en-US", "en-US-Standard-D"),
    "hi": ("hi-IN", "hi-IN-Standard-B"),
    "ar": ("ar-XA", "ar-XA-Standard-B"),
    "ms": ("ms-MY", "ms-MY-Standard-B"),
}
LANGUAGES = {"zh-TW", "en", "hi", "ar", "ms"}
PACIFIC = ZoneInfo("America/Los_Angeles")

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 8192
db = firestore.Client(project=PROJECT)
translator = translate_v3.TranslationServiceClient()
synthesizer = texttospeech.TextToSpeechClient()


@firestore.transactional
def reserve(transaction, record, characters, limit):
    snapshot = record.get(transaction=transaction)
    used = snapshot.to_dict()["characters"] if snapshot.exists else 0
    if used + characters > limit:
        return False
    transaction.set(record, {"characters": used + characters})
    return True


@app.after_request
def cors(response):
    response.headers["Vary"] = "Origin"
    response.headers["Cache-Control"] = "no-store"
    if request.headers.get("Origin") == ORIGIN:
        response.headers["Access-Control-Allow-Origin"] = ORIGIN
        response.headers["Access-Control-Allow-Methods"] = "POST, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    return response


@app.route("/translate", methods=["POST", "OPTIONS"])
def translate():
    if request.headers.get("Origin") != ORIGIN:
        return jsonify(error="origin"), 403
    if request.method == "OPTIONS":
        return "", 204
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify(error="input"), 400
    text = payload.get("text")
    source = payload.get("source")
    target = payload.get("target")
    if not all(isinstance(value, str) for value in (text, source, target)):
        return jsonify(error="input"), 400
    text = text.strip()
    if not 1 <= len(text) <= 500 or source not in LANGUAGES or target not in LANGUAGES or source == target:
        return jsonify(error="input"), 400

    month = datetime.now(PACIFIC).strftime("%Y-%m")
    record = db.collection("translation_usage").document(month)
    try:
        if not reserve(db.transaction(), record, len(text), MONTHLY_LIMIT):
            return jsonify(error="monthly_limit"), 429
        response = translator.translate_text(
            parent=f"projects/{PROJECT}/locations/global",
            contents=[text],
            mime_type="text/plain",
            source_language_code=source,
            target_language_code=target,
            retry=None,
            timeout=10,
        )
        return jsonify(text=response.translations[0].translated_text)
    except Exception as error:
        app.logger.error("Translation request failed: %s", type(error).__name__)
        return jsonify(error="unavailable"), 503
@app.route("/speak", methods=["POST", "OPTIONS"])
def speak():
    if request.headers.get("Origin") != ORIGIN:
        return jsonify(error="origin"), 403
    if request.method == "OPTIONS":
        return "", 204
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify(error="input"), 400
    text, language = payload.get("text"), payload.get("language")
    if not isinstance(text, str) or not isinstance(language, str) or language not in VOICES:
        return jsonify(error="input"), 400
    text = text.strip()
    if not text or len(text.encode("utf-8")) > 5000:
        return jsonify(error="input"), 400

    month = datetime.now(PACIFIC).strftime("%Y-%m")
    record = db.collection("speech_usage").document(month)
    try:
        if not reserve(db.transaction(), record, len(text), SPEECH_MONTHLY_LIMIT):
            return jsonify(error="monthly_limit"), 429
        locale, voice = VOICES[language]
        audio = synthesizer.synthesize_speech(
            input=texttospeech.SynthesisInput(text=text),
            voice=texttospeech.VoiceSelectionParams(language_code=locale, name=voice),
            audio_config=texttospeech.AudioConfig(audio_encoding=texttospeech.AudioEncoding.MP3),
            retry=None,
            timeout=10,
        )
        return Response(audio.audio_content, mimetype="audio/mpeg")
    except Exception as error:
        app.logger.error("Speech request failed: %s", type(error).__name__)
        return jsonify(error="unavailable"), 503
PY

gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com firestore.googleapis.com translate.googleapis.com texttospeech.googleapis.com --project="$project"
if ! gcloud firestore databases describe --database='(default)' --project="$project" >/dev/null 2>&1; then
  gcloud firestore databases create --database='(default)' --location="$region" --type=firestore-native --project="$project"
fi

for account in trip-translator "$build_name"; do
  if ! gcloud iam service-accounts describe "$account@$project.iam.gserviceaccount.com" --project="$project" >/dev/null 2>&1; then
    gcloud iam service-accounts create "$account" --project="$project"
  fi
done
for role in roles/cloudtranslate.user roles/datastore.user roles/serviceusage.serviceUsageConsumer; do
  gcloud projects add-iam-policy-binding "$project" --member="serviceAccount:$runtime" --role="$role" --condition=None --quiet >/dev/null
done
gcloud projects add-iam-policy-binding "$project" --member="serviceAccount:$build" --role=roles/run.builder --condition=None --quiet >/dev/null

gcloud run deploy "$service" --source="$work" --region="$region" --project="$project" \
  --service-account="$runtime" --build-service-account="projects/$project/serviceAccounts/$build" \
  --set-env-vars="TRANSLATION_PROJECT=$project" --allow-unauthenticated \
  --min-instances=0 --max-instances=1 --cpu=1 --memory=512Mi --quiet
url="$(gcloud run services describe "$service" --region="$region" --project="$project" --format='value(status.url)')"
printf '\nService URL: %s\n' "$url"
curl --fail-with-body --silent --show-error --max-time 30 "$url/translate" \
  -H 'Origin: https://cocowu740326.github.io' -H 'Content-Type: application/json' \
  --data '{"text":"你好","source":"zh-TW","target":"en"}'
printf '\n'
for lang in zh-TW en hi ar ms; do
  curl --fail-with-body --silent --show-error --max-time 30 "$url/speak" \
    -H 'Origin: https://cocowu740326.github.io' -H 'Content-Type: application/json' \
    --data "{\"text\":\"123\",\"language\":\"$lang\"}" -o "$work/$lang.mp3"
  test -s "$work/$lang.mp3"
  printf 'MP3 OK: %s\n' "$lang"
done
