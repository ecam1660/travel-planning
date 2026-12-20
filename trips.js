/* ── Trip config ──────────────────────────────────────────────────────────
   One entry per destination. Every page loads this file first and reads TRIP.
   Pick a trip with ?trip=<id> in the URL (e.g. index.html?trip=mexico); with
   no ?trip= the last trip used in this browser opens, else the first listed.

   Files live in data/<id>/birds.csv and data/<id>/nonbirds.csv.
   birds       bird CSV (first header cell = trip name; it keys saved progress,
               so each trip's CSV needs its own first header cell)
   nonbirds    non-bird CSV, or null if the trip has none yet
   mapCenter   [lat, lng] and mapZoom for map.html
   groupOrder  flashcard SGroup chip order (names not listed still appear, after these)
   hidden      true = left out of the trip dropdown (still reachable via ?trip=)

   Photos are shared: every trip reads photos/{slug}.jpg, so a species
   photographed for one trip is already there for the others. */
var TRIPS = {
  peru: {
    name: 'Peru',
    birds: 'data/peru/birds.csv',
    nonbirds: 'data/peru/nonbirds.csv',   /* still the Malaysia & Singapore data */
    mapCenter: [-9.5, -74.5], mapZoom: 6,
    groupOrder: [
      'Groundbirds', 'Waterbirds', 'Pigeons & Doves', 'Swifts & Swallows', 'Hummingbirds',
      'Raptors', 'Woodpeckers', 'Other Piciformes', 'Parrots',
      '"Ant" Birds', 'Woodcreepers', 'Flycatchers', 'Large Perchers', 'Little Singers',
      'Scritchers', 'Tanagers & Allies', 'Odds & Ends'
    ]
  },
  mexico: {
    name: 'Mexico',
    birds: 'data/mexico/birds.csv',
    nonbirds: null,
    mapCenter: [21.0, -105.0], mapZoom: 8,
    groupOrder: [
      'Groundbirds', 'Waterbirds', 'Swallows & Swifts', 'Hummingbirds', 'Raptors',
      'Woodpeckers', 'Other Special', 'Tyrant Flycatchers', 'Stately Perchers', 'Loudmouths',
      'Scratchy Scritchy', 'Little Singers', 'Warblers', 'Sparrows', 'Tanagers & Allies'
    ]
  }
};

var TRIP_ID = (function() {
  var q = (location.search.match(/[?&]trip=([^&]+)/) || [])[1];
  var saved = null;
  try { saved = localStorage.getItem('travel_current_trip'); } catch(e) {}
  var id = (q && TRIPS[q]) ? q : (saved && TRIPS[saved]) ? saved : Object.keys(TRIPS)[0];
  try { localStorage.setItem('travel_current_trip', id); } catch(e) {}
  return id;
})();
var TRIP = TRIPS[TRIP_ID];

/* Non-bird saved progress was stored under a blank key before trips existed;
   hand it to Peru once so nothing is lost. */
(function() {
  try {
    if (TRIP_ID === 'peru' && localStorage.getItem('nonbirds_observed_Peru') === null) {
      var old = localStorage.getItem('nonbirds_observed_');
      if (old !== null) localStorage.setItem('nonbirds_observed_Peru', old);
    }
  } catch(e) {}
})();

/* Keep ?trip= on links between pages, hide Non-Birds links when the trip has
   none, and add the trip dropdown to the header. */
document.addEventListener('DOMContentLoaded', function() {
  var links = document.querySelectorAll('a[href$=".html"]');
  for (var i = 0; i < links.length; i++) {
    var a = links[i];
    var page = a.getAttribute('href');
    if (/^https?:/.test(page)) continue;
    if (page === 'nonbirds.html' && !TRIP.nonbirds) { a.style.display = 'none'; continue; }
    a.setAttribute('href', page + '?trip=' + TRIP_ID);
  }

  var ids = Object.keys(TRIPS).filter(function(id) { return !TRIPS[id].hidden || id === TRIP_ID; });
  var header = document.querySelector('.header');
  if (!header || ids.length < 2) return;
  var st = document.createElement('style');
  st.textContent = '.trip-select,.trip-select:hover{-webkit-appearance:none;appearance:none;font-family:inherit;'
    + 'padding-right:24px;background-image:linear-gradient(45deg,transparent 50%,#C4D4C8 50%),'
    + 'linear-gradient(135deg,#C4D4C8 50%,transparent 50%);background-position:calc(100% - 13px) 50%,'
    + 'calc(100% - 9px) 50%;background-size:4px 4px;background-repeat:no-repeat;}'
    + '.trip-select option{color:#222;background:#fff;}'
    + '@media(max-width:480px){.trip-select{font-size:16px;padding-top:3px;padding-bottom:3px;}}';
  document.head.appendChild(st);
  var sel = document.createElement('select');
  sel.className = 'nav-btn trip-select';
  sel.title = 'Switch trip';
  ids.forEach(function(id) {
    var o = document.createElement('option');
    o.value = id; o.textContent = TRIPS[id].name;
    if (id === TRIP_ID) o.selected = true;
    sel.appendChild(o);
  });
  sel.addEventListener('change', function() {
    location.href = location.pathname + '?trip=' + sel.value;
  });
  var h1 = header.querySelector('h1');
  header.insertBefore(sel, h1 ? h1.nextSibling : header.firstChild);
});
