(function () {
  'use strict';
  var unit = localStorage.getItem('weatherly.unit') || 'c';
  var last = null;
  var $ = function (id) { return document.getElementById(id); };

  function iconFor(code) {
    if (code === 0) return '☀️';
    if (code <= 3) return '⛅';
    if (code <= 48) return '🌫️';
    if (code <= 67) return '🌧️';
    if (code <= 77) return '🌨️';
    if (code <= 82) return '🌧️';
    if (code <= 86) return '🌨️';
    return '⛈️';
  }
  function descFor(code) {
    var map = { 0: 'clear sky', 1: 'mainly clear', 2: 'partly cloudy', 3: 'overcast', 45: 'fog', 48: 'depositing rime fog', 51: 'light drizzle', 53: 'drizzle', 55: 'dense drizzle', 61: 'slight rain', 63: 'rain', 65: 'heavy rain', 71: 'slight snow', 73: 'snow', 75: 'heavy snow', 80: 'rain showers', 81: 'rain showers', 82: 'violent showers', 95: 'thunderstorm' };
    return map[code] || (code >= 96 ? 'thunderstorm with hail' : 'variable conditions');
  }
  function temp(c) { return unit === 'c' ? Math.round(c) : Math.round(c * 9 / 5 + 32); }
  function wind(km) { return unit === 'c' ? Math.round(km) + ' km/h' : Math.round(km * 0.621371) + ' mph'; }
  function setMsg(text) { $('msg').textContent = text || ''; }

  function recents() {
    try { return JSON.parse(localStorage.getItem('weatherly.recent')) || []; } catch (e) { return []; }
  }
  function renderRecent() {
    var box = $('recent');
    box.innerHTML = '';
    recents().forEach(function (name) {
      var b = document.createElement('button');
      b.textContent = name;
      b.addEventListener('click', function () { searchCity(name); });
      box.appendChild(b);
    });
  }
  function remember(name) {
    var list = recents().filter(function (x) { return x !== name; });
    list.unshift(name);
    localStorage.setItem('weatherly.recent', JSON.stringify(list.slice(0, 6)));
    renderRecent();
  }
  async function geocode(name) {
    var url = 'https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(name) + '&count=1&language=en&format=json';
    var res = await fetch(url);
    if (!res.ok) throw new Error('Geocoding request failed');
    var data = await res.json();
    if (!data.results || !data.results.length) throw new Error('No city found for "' + name + '"');
    return data.results[0];
  }
  async function fetchWeather(lat, lon, timezone) {
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
      '&timezone=' + encodeURIComponent(timezone || 'auto') + '&forecast_days=7';
    var res = await fetch(url);
    if (!res.ok) throw new Error('Weather request failed');
    return res.json();
  }
  function render(data, place) {
    last = { data: data, place: place };
    var c = data.current;
    $('place').textContent = place;
    $('localtime').textContent = c.time.replace('T', ' · ');
    $('icon').textContent = iconFor(c.weather_code);
    $('temp').textContent = temp(c.temperature_2m) + '°';
    $('unit').textContent = '°' + unit.toUpperCase();
    $('desc').textContent = descFor(c.weather_code);
    $('feels').textContent = temp(c.apparent_temperature) + '°';
    $('humidity').textContent = c.relative_humidity_2m + '%';
    $('wind').textContent = wind(c.wind_speed_10m);
    var probs = data.daily.precipitation_probability_max || [];
    $('rain').textContent = (probs[0] == null ? 0 : probs[0]) + '%';

    var maxes = data.daily.temperature_2m_max, mins = data.daily.temperature_2m_min;
    var hi = Math.max.apply(null, maxes), lo = Math.min.apply(null, mins), range = hi - lo || 1;
    var days = $('days'); days.innerHTML = '';
    data.daily.time.forEach(function (date, i) {
      var row = document.createElement('div'); row.className = 'day';
      var width = Math.round(((maxes[i] - lo) / range) * 100) + 5;
      row.innerHTML = '<strong>' + new Date(date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short' }) + '</strong>' +
        '<span>' + iconFor(data.daily.weather_code[i]) + '</span>' +
        '<span class="bar"><i style="width:' + Math.min(width, 100) + '%"></i></span>' +
        '<small>' + temp(maxes[i]) + '° / ' + temp(mins[i]) + '°</small>';
      days.appendChild(row);
    });
    $('content').classList.remove('hidden');
  }
  async function searchCity(name) {
    name = name.trim();
    if (!name) return;
    setMsg('Looking up ' + name + '…');
    try {
      var place = await geocode(name);
      var label = place.name + (place.country ? ', ' + place.country : '');
      var data = await fetchWeather(place.latitude, place.longitude, place.timezone);
      remember(label); setMsg(''); render(data, label);
    } catch (e) { setMsg(e.message || 'Something went wrong. Please try again.'); }
  }
  $('search').addEventListener('submit', function (e) { e.preventDefault(); searchCity($('city').value); });
  $('geo').addEventListener('click', function () {
    if (!navigator.geolocation) { setMsg('Geolocation is not available in this browser.'); return; }
    setMsg('Finding your location…');
    navigator.geolocation.getCurrentPosition(async function (pos) {
      try {
        var data = await fetchWeather(pos.coords.latitude, pos.coords.longitude);
        setMsg(''); render(data, 'Your location');
      } catch (e) { setMsg(e.message); }
    }, function () { setMsg('Location permission denied.'); });
  });
  $('unit').addEventListener('click', function () {
    unit = unit === 'c' ? 'f' : 'c';
    localStorage.setItem('weatherly.unit', unit);
    if (last) render(last.data, last.place);
  });
  renderRecent();
  searchCity('Pune');
})();
