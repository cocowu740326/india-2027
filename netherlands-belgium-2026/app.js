const translations = {
  title:["荷蘭・比利時夏日旅行","Netherlands & Belgium Summer Trip"],
  dates:["7月19日 — 8月4日","July 19 – August 4"],
  tagline:["每日時間軸・景點圖文・交通與住宿","Daily timeline · Illustrated sights · Transport and hotels"],
  first:["行程首日","First day"],swipe:["左右滑看更多日期","Scroll for more dates"],
  poster:["查看當日行程插畫","View illustrated itinerary"],
  prev:["前一天","Previous day"],next:["後一天","Next day"],
  local:["時間均為當地時間","Times are local"],
  "景點":["景點","Sight"],"餐飲":["餐飲","Dining"],"活動":["活動","Event"],"購物":["購物","Shopping"],"住宿":["住宿","Hotel"],"交通":["交通","Transport"],
  image:["AI 景點示意圖","AI-generated illustration"],
  route:["阿姆斯特丹 · 鹿特丹 · 根特 · 布魯塞爾 · 馬斯垂克 · 烏特勒支 · 阿姆斯特丹","Amsterdam · Rotterdam · Ghent · Brussels · Maastricht · Utrecht · Amsterdam"],
  days:["每日行程","Daily itinerary"],transport:["交通與住宿","Transport & hotels"],food:["餐廳筆記","Food notes"],
  "transport-note":["航班時間依航空公司通知與行事曆。地圖可查看各段路線。","Flight times come from airline notices and the calendar. Map links show each route."],
  flights:["航班與路線","Flights & routes"],stays:["住宿","Hotels"],
  footer:["依原始行程、訂位信、行事曆與旅途對話整理。景點示意圖由 AI 製作。","Based on the original itinerary, bookings, calendar and trip messages. Attraction illustrations are AI-generated."],
  top:["回到頁首","Back to top"],all:["全部","All dates"],nl:["荷蘭","Netherlands"],be:["比利時","Belgium"],travel:["往返航班","Outbound & return flights"],
  visit:["到訪有紀錄","Visit documented"],record:["有行程紀錄","Record available"],plan:["原規劃","Original plan"],unclear:["待核對","Unresolved"],
  official:["官方資訊","Official information"],map:["地圖","Map"],mapDirections:["路線地圖","Directions"],hotel:["住宿","Hotel"],
  nav:["旅遊手帳","Travel journal"],filter:["依區域篩選","Filter by region"]
};

let lang = 0;
try { lang = localStorage.getItem("journal-language") === "en" ? 1 : 0; } catch {}
const openPosters = new Set();
const t = key => translations[key][lang];
const byId = name => document.getElementById(name);

function node(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content) element.textContent = content;
  return element;
}

function mapLink(content, query) {
  const link = node("a", "", content);
  link.href = "https://www.google.com/maps/" + query;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function mapSearch(name, label = t("map")) {
  return mapLink(label, "search/?" + new URLSearchParams({api:"1",query:name}));
}

function badge(status) {
  return node("span", "status " + status, t(status));
}

const cities = [
  ["桃園","Taipei"],["阿姆斯特丹","Amsterdam"],["鹿特丹","Rotterdam"],["海牙","The Hague"],
  ["高達・台夫特","Gouda · Delft"],["根特","Ghent"],["布魯日","Bruges"],["布魯塞爾","Brussels"],
  ["迪南・杜爾布伊","Dinant · Durbuy"],["馬斯垂克","Maastricht"],["烏特勒支","Utrecht"],["羊角村","Giethoorn"],
  ["阿姆斯特丹","Amsterdam"],["阿姆斯特丹","Amsterdam"],["阿姆斯特丹","Amsterdam"],
  ["阿姆斯特丹","Amsterdam"],["香港・桃園","Hong Kong · Taipei"]
];

function dateLabel(date) {
  const weekday = new Intl.DateTimeFormat(lang ? "en-GB" : "zh-TW", {weekday:"short",timeZone:"UTC"});
  return date.replace("-", "/") + " (" + weekday.format(new Date("2026-" + date + "T12:00:00Z")).replace(/^週/, "") + ")";
}

function dayNumber(index) {
  return lang ? "Day " + (index + 1) : "第 " + (index + 1) + " 天";
}

function dateElement(date, className) {
  const time = node("time",className,dateLabel(date));
  time.dateTime = "2026-" + date;
  return time;
}

function dateLink(index, label, relation) {
  const link = node("a","",label);
  link.href = "#d" + index;
  if (relation) link.rel = relation;
  return link;
}

const posterArt = {
  "07-19":"extra-6","07-22":"west-7","07-23":"cities-0","07-25":"cities-7",
  "07-28":"border-7","07-30":"north-3","07-31":"north-5","08-01":"north-6",
  "08-02":"north-7","08-03":"north-8","08-04":"extra-7"
};

function buildPoster(date, art, title, events, city) {
  const poster = node("details","daily-poster");
  poster.open = openPosters.has(date);
  poster.addEventListener("toggle", () => poster.open ? openPosters.add(date) : openPosters.delete(date));
  const figure = node("figure","folio");
  const header = node("div","folio-head");
  header.append(node("span","",dateLabel(date) + " · " + city),node("strong","",title));
  const picture = node("img");
  picture.src = posterArt[date] ? "spots/" + posterArt[date] + ".webp" : "card-" + art + ".webp";
  picture.alt = "";
  picture.loading = "lazy";
  const list = node("ol");
  for (const [status,time,zh,en] of events) {
    const item = node("li");
    item.append(node("span","",time || t(status)),node("span","",lang ? en : zh));
    list.append(item);
  }
  figure.append(header,picture,list);
  poster.append(node("summary","",t("poster")),figure);
  return poster;
}

function restaurantLink(url, label) {
  const link = node("a","",label);
  link.href=url; link.target="_blank"; link.rel="noopener noreferrer";
  return link;
}
function findRestaurant(place, title) {
  const normalize = v => (v || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const value = normalize(place);
  const fallback = normalize(title);
  return restaurantDetails.find(r => r.aliases.some(a => value.includes(normalize(a)))) ||
    (!value ? restaurantDetails.find(r => r.aliases.some(a => fallback.includes(normalize(a)))) : null);
}
function restaurantRating(info, place) {
  const block=node("div","restaurant-rating");
  const headline=node("div","restaurant-score");
  headline.append(node("strong","restaurant-stars","★ " + info.rating.toFixed(1) + " / 5"), node("span","restaurant-count",info.count.toLocaleString(lang ? "en-US" : "zh-TW") + (lang ? " reviews" : " 則評價")));
  block.append(headline,node("p","restaurant-source",info.source[lang]),node("p","restaurant-review",(lang ? "Review summary: " : "綜合評價：") + info.review[lang]));
  block.append(mapSearch(place,lang ? "Latest Google Maps listing" : "查看 Google Maps 最新評價"));
  if (info.statusUrl) block.append(" · ",restaurantLink(info.statusUrl,lang ? "Current status" : "最新營業狀態"));
  return block;
}
function restaurantMenu(key, info, label) {
  if (!key || !travelMenus[key]) return null;
  {
    const details = node("details","event-menu");
    details.append(node("summary","",label?.[lang] ?? (lang ? "Menu · English / Chinese" : "展開菜單｜中英文對照")));
    for (const group of travelMenus[key]) {
      details.append(node("h4","",group.name[lang]));
      const list = node("ul","event-menu-list");
      for (const [name,zh,en,price] of group.items) {
        const item = node("li");
        const label = node("div");
        if (name) label.append(node("strong","",name));
        label.append(node("span","event-menu-description",lang ? en + "｜" + zh : zh + "｜" + en));
        item.append(label);
        if (price != null) item.append(node("span","event-menu-price","€" + price));
        list.append(item);
      }
      details.append(list);
    }
    const note = node("p","restaurant-source",lang ? "Selected published dishes and prices; not the original bill. No price shown where unverified." : "公開菜單精選餐點與參考價格，非當日帳單；未核實價格不填。");
    details.append(note);
    if (info?.menuUrl) details.append(restaurantLink(info.menuUrl,lang ? "Menu source" : "菜單來源／查看更多"));
    return details;
  }
}

function buildEvent(status, time, title, place, type, description, art, officialUrl, extras) {
  const event = node("div",extras?.alignTime ? "event event-keep-time-column" : "event");
  const content = node("div");
  const restaurant = findRestaurant(place,title);
  if (restaurant && !type) type = "餐飲";
  if (type) content.append(node("span","type",t(type)),document.createTextNode(" "));
  content.append(badge(status),node("strong","event-title",title));
  if (description) content.append(node("p","description",description));
  if (restaurant) content.append(restaurantRating(restaurant,place || title));
  if (art) {
    const picture = node("img","spot-photo");
    picture.src = "spots/" + art + ".webp";
    picture.alt = title;
    picture.loading = "lazy";
    picture.decoding = "async";
    const figure = node("figure","spot-figure");
    figure.append(picture,node("figcaption","",t("image")));
    content.append(figure);
  }
  for (const photo of extras?.photos ?? (extras?.photo ? [extras] : [])) {
    const figure = node("figure", "spot-figure");
    const picture = node("img","spot-photo");
    picture.src = photo.photo.startsWith("https://") ? photo.photo : "spots/" + photo.photo;
    if (photo.photoFit === "contain") picture.classList.add("spot-photo-contain");
    picture.alt = photo.caption[lang];
    picture.loading = "lazy";
    picture.decoding = "async";
    const caption = node("figcaption","",photo.caption[lang]);
    if (photo.credit) {
      const source = node("a","",lang ? "Source" : "照片來源");
      source.href = photo.credit;
      const license = node("a","",photo.licenseName ?? "CC BY-SA 3.0");
      license.href = photo.license;
      caption.append(" · ",source);
      if (photo.license) caption.append(" · ",license);
    }
    figure.append(picture,caption);
    content.append(figure);
  }
  if (place) content.append(mapSearch(place));
  if (officialUrl) {
    if (place) content.append(document.createTextNode(" · "));
    const source = node("a","",t("official"));
    source.href = officialUrl;
    source.target = "_blank";
    source.rel = "noopener noreferrer";
    content.append(source);
  }
  if (extras?.links) for (const link of extras.links) {
    const source = node("a","",link[lang]);
    source.href = link[2];
    source.target = "_blank";
    source.rel = "noopener noreferrer";
    content.append(" · ",source);
  }
  const menu = restaurantMenu(extras?.menu || restaurant?.key, restaurant, extras?.menuLabel);
  if (menu) content.append(menu);
  event.append(node("div","time",time),content);
  return event;
}

function renderDays() {
  const dayCards = document.createDocumentFragment();
  const days = document.createDocumentFragment();
  for (const [index,[date,region,art,zh,en,hotel,hotelStatus,events]] of trip.entries()) {
    const title = lang ? en : zh;
    const city = cities[index][lang];
    const link = dateLink(index);
    link.append(dateElement(date,"trip-card-date"),node("strong","trip-card-city",city),node("span","trip-card-number",dayNumber(index)));
    dayCards.append(link);

    const day = node("section","day");
    day.id = "d" + index;
    const label = node("p","trip-day-label");
    label.append(dateElement(date),node("span","",city),node("span","trip-day-number",dayNumber(index)));
    const adjacent = node("div","day-step");
    if (index > 0) adjacent.append(dateLink(index-1,dateLabel(trip[index-1][0]) + " " + t("prev"),"prev"));
    if (index < trip.length - 1) adjacent.append(dateLink(index+1,t("next") + " " + dateLabel(trip[index+1][0]),"next"));
    day.append(label,node("h2","",title),node("small","",t(region) + " · " + t("local")),adjacent,buildPoster(date,art,title,events,city));

    const timeline = node("div","timeline");
    for (const [position,[status,time,zhEvent,enEvent,place,note]] of events.entries()) {
      const entries = sights[date]?.[position];
      if (!entries) {
        timeline.append(buildEvent(status,lang ? (note?.[3]?.timeEn ?? time) : time,lang ? enEvent : zhEvent,place,note?.[3]?.type ?? null,note?.[lang],null,note?.[2],note?.[3]));
        continue;
      }
      for (const [type,zhName,enName,image,zhText,enText,map] of entries) {
        timeline.append(buildEvent(status,time,lang ? enName : zhName,map,type,lang ? enText : zhText,image));
      }
    }
    day.append(timeline);
    if (hotel) {
      const lodging = node("div","hotel-line");
      lodging.append(document.createTextNode(t("hotel") + " · "),mapSearch(hotel,hotel),badge(hotelStatus));
      day.append(lodging);
    }
    const back = node("a","back-top",t("days"));
    back.href = "#itinerary";
    day.append(back);
    days.append(day);
  }
  byId("trip-day-cards").replaceChildren(dayCards);
  byId("timeline").replaceChildren(days);
  markCurrentDate();
}

function markCurrentDate() {
  for (const link of byId("trip-day-cards").children) {
    if (link.hash === location.hash) link.setAttribute("aria-current","date");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("hashchange",markCurrentDate);

function renderOverview() {
  const routes = byId("routing");
  routes.replaceChildren();
  for (const [date,flight] of [["7/19","KL808 · TPE 23:59 → AMS 08:15 (+1)"],["8/3","KL887 · AMS 21:25 → HKG 15:25 (+1)"],["8/4","CI916 · HKG 17:35 → TPE 19:25"]]) {
    const row = node("div","data-row");
    row.append(node("span","data-date",date),node("span","",flight));
    routes.append(row);
  }
  for (const [zh,en,origin,destination,waypoint,mode] of maps) {
    const query = new URLSearchParams({api:"1",origin,destination,travelmode:mode ?? "transit"});
    if (waypoint) query.set("waypoints",waypoint);
    const row = node("div","map-row");
    row.append(mapLink(lang ? en : zh,"dir/?" + query));
    routes.append(row);
  }
  const hotels = byId("hotels");
  hotels.replaceChildren();
  for (const [date,city,hotel,status] of stays) {
    const row = node("div","data-row");
    row.append(node("span","data-date",date),mapSearch(hotel + " " + city,hotel),badge(status));
    hotels.append(row);
  }
  const dining = byId("dining");
  dining.replaceChildren();
  for (const [city,name,zh,en,status] of food) {
    const card = node("article","food-card");
    const heading = node("h3");
    heading.append(mapSearch(name.split(" / ")[0] + " " + city,name));
    card.append(node("span","data-date",city),heading,node("p","",lang ? en : zh),badge(status));
    const restaurant = findRestaurant(name,city);
    if (restaurant) {
      card.append(restaurantRating(restaurant,name + " " + city));
      const menu = restaurantMenu(restaurant.key,restaurant);
      if (menu) card.append(menu);
    }
    dining.append(card);
  }
}

function render() {
  document.documentElement.lang = lang ? "en" : "zh-Hant";
  document.title = t("title") + (lang ? " | 2026 Summer Travel Journal" : "｜2026 夏日旅行手帳");
  document.querySelectorAll("[data-copy]").forEach(element => { element.textContent = t(element.dataset.copy); });
  document.querySelectorAll("[data-language]").forEach(button => {
    button.setAttribute("aria-pressed", String(Number(button.dataset.language) === lang));
  });
  document.querySelector(".language-switch").setAttribute("aria-label",lang ? "Language" : "網站語言");
  byId("quick-links").setAttribute("aria-label",lang ? "Trip shortcuts" : "行程捷徑");
  byId("legend").replaceChildren(...["visit","record","plan","unclear"].map(badge));
  renderDays();
  renderOverview();
}

document.querySelectorAll("[data-language]").forEach(button => {
  button.addEventListener("click", () => {
    lang = Number(button.dataset.language);
    try { localStorage.setItem("journal-language",lang ? "en" : "zh"); } catch {}
    render();
  });
});
render();
const initialSection = document.getElementById(location.hash.slice(1));
if (initialSection) initialSection.scrollIntoView({behavior:"instant"});
