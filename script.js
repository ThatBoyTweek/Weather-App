// Weather App — Open-Meteo + Open-Meteo Geocoding
// Features: search, current weather card, 7-day forecast, hourly list, units menu

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

const state = {
	units: {
		temp: 'c', // c|f
		wind: 'kmh', // kmh|mph
		precip: 'mm', // mm|inch
	},
	coords: null,
	place: null,
	daily: null,
	hourly: null,
};

function formatDate(dateStr, opts = {}) {
	try {
		const d = new Date(dateStr);
		return new Intl.DateTimeFormat(undefined, opts).format(d);
	} catch { return dateStr; }
}

function iconFor(code, isDay = true) {
	// Minimal mapping using provided icons
	// Reference: https://open-meteo.com/en/docs#weathervariables
	const m = new Map([
		[[0], 'icon-sunny.webp'],
		[[1, 2], 'icon-partly-cloudy.webp'],
		[[3], 'icon-overcast.webp'],
		[[45, 48], 'icon-fog.webp'],
		[[51, 53, 55, 56, 57], 'icon-drizzle.webp'],
		[[61, 63, 65, 66, 67], 'icon-rain.webp'],
		[[71, 73, 75, 77], 'icon-snow.webp'],
		[[80, 81, 82], 'icon-rain.webp'],
		[[85, 86], 'icon-snow.webp'],
		[[95, 96, 99], 'icon-storm.webp'],
	]);
	for (const [keys, file] of m) if (keys.includes(code)) return `./assets/images/${file}`;
	return `./assets/images/${isDay ? 'icon-sunny.webp' : 'icon-overcast.webp'}`;
}

function unitSymbols() {
	return {
		temp: state.units.temp === 'c' ? '°C' : '°F',
		wind: state.units.wind === 'kmh' ? 'km/h' : 'mph',
		precip: state.units.precip === 'mm' ? 'mm' : 'in',
	};
}

function cToF(c) { return (c * 9) / 5 + 32; }
function kmhToMph(k) { return k / 1.60934; }
function mmToIn(mm) { return mm / 25.4; }

function withUnit(value, type, dp = 0) {
	const sym = unitSymbols()[type];
	let v = value;
	if (type === 'temp' && state.units.temp === 'f') v = cToF(value);
	if (type === 'wind' && state.units.wind === 'mph') v = kmhToMph(value);
	if (type === 'precip' && state.units.precip === 'inch') v = mmToIn(value);
	return `${v.toFixed(dp)} ${sym}`.trim();
}

async function geocode(query) {
	const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
	url.searchParams.set('name', query);
	url.searchParams.set('count', '1');
	url.searchParams.set('language', 'en');
	url.searchParams.set('format', 'json');
	const res = await fetch(url);
	if (!res.ok) throw new Error('Geocoding failed');
	const j = await res.json();
	if (!j.results || !j.results.length) throw new Error('No results found');
	const r = j.results[0];
	return {
		name: `${r.name}${r.admin1 ? ', ' + r.admin1 : ''}${r.country ? ', ' + r.country : ''}`,
		lat: r.latitude,
		lon: r.longitude,
		timezone: r.timezone || 'auto',
	};
}

async function fetchWeather({ lat, lon, timezone }) {
	const url = new URL('https://api.open-meteo.com/v1/forecast');
	url.searchParams.set('latitude', lat);
	url.searchParams.set('longitude', lon);
	url.searchParams.set('timezone', timezone);
	url.searchParams.set('current', ['temperature_2m', 'relative_humidity_2m', 'apparent_temperature', 'is_day', 'precipitation', 'weather_code', 'wind_speed_10m'].join(','));
	url.searchParams.set('hourly', ['temperature_2m', 'weather_code', 'precipitation', 'is_day'].join(','));
	url.searchParams.set('daily', ['temperature_2m_max', 'temperature_2m_min', 'weather_code', 'precipitation_sum'].join(','));
	const res = await fetch(url);
	if (!res.ok) throw new Error('Weather request failed');
	return res.json();
}

function renderToday(place, data) {
	$('#place-name').textContent = place.name;
	$('#place-date').textContent = formatDate(data.current.time, { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' });
	$('#today-temp').textContent = withUnit(data.current.temperature_2m, 'temp', 0).replace(' ', '');
	$('#today-icon').src = iconFor(data.current.weather_code, !!data.current.is_day);
	$('#today-icon').alt = 'Current weather';

	$('#stat-feels').textContent = withUnit(data.current.apparent_temperature, 'temp', 0);
	$('#stat-humidity').textContent = `${Math.round(data.current.relative_humidity_2m)}%`;
	$('#stat-wind').textContent = withUnit(data.current.wind_speed_10m, 'wind', 0);
	const precip = data.current.precipitation ?? 0;
	$('#stat-precip').textContent = withUnit(precip, 'precip', precip < 1 && state.units.precip === 'mm' ? 1 : 2);
}

function renderDaily(daily) {
	const days = daily.time.map((t, i) => ({
		date: t,
		code: daily.weather_code[i],
		tmax: daily.temperature_2m_max[i],
		tmin: daily.temperature_2m_min[i],
	}));
	const ul = $('#daily-list');
	ul.innerHTML = '';
	for (const d of days.slice(0, 7)) {
		const li = document.createElement('li');
		li.className = 'day';
		li.innerHTML = `
			<div class="day__name">${formatDate(d.date, { weekday: 'short' })}</div>
			<img class="day__icon" src="${iconFor(d.code)}" alt="" />
			<div class="day__temps">
				<strong>${withUnit(d.tmax, 'temp', 0)}</strong>
				<span>${withUnit(d.tmin, 'temp', 0)}</span>
			</div>
		`;
		ul.appendChild(li);
	}
}

function renderHourly(hourly, dayIndex) {
	const list = $('#hourly-list');
	list.innerHTML = '';
	const start = dayIndex * 24;
	const end = start + 24;
	for (let i = start; i < Math.min(end, hourly.time.length); i++) {
		const d = new Date(hourly.time[i]);
		const li = document.createElement('li');
		li.className = 'hour';
		li.innerHTML = `
			<div class="hour__time">${d.toLocaleTimeString([], { hour: 'numeric' })}</div>
			<img class="hour__icon" src="${iconFor(hourly.weather_code[i], !!hourly.is_day[i])}" alt="" />
			<div class="hour__temp">${withUnit(hourly.temperature_2m[i], 'temp', 0)}</div>
		`;
		list.appendChild(li);
	}
}

function applyUnits() {
	if (!state.daily || !state.hourly || !state.place) return;
	// Re-render based on unit conversions
	renderToday(state.place, state.allData);
	renderDaily(state.daily);
	const selIndex = parseInt($('#hourly-day-select').value, 10) || 0;
	renderHourly(state.hourly, selIndex);
}

async function handleSearch(query) {
	setLoading(true);
	setFeedback('Searching…');
	try {
		const place = await geocode(query);
		state.place = place;
		const data = await fetchWeather(place);
		state.allData = data;
		state.daily = data.daily;
		state.hourly = data.hourly;
		renderToday(place, data);
		renderDaily(data.daily);
		renderHourly(data.hourly, 0);
		setFeedback('');
	} catch (e) {
		console.error(e);
		setFeedback('No results. Try another place.');
	} finally {
		setLoading(false);
	}
}

function setLoading(is) {
	const btn = $('#search-button');
	btn.classList.toggle('loading', is);
	$('#search-input').disabled = !!is;
}
function setFeedback(msg) { $('#feedback').textContent = msg; }

function bindUI() {
	$('#search-form').addEventListener('submit', (e) => {
		e.preventDefault();
		const q = $('#search-input').value.trim();
		if (q) handleSearch(q);
	});

	$('#hourly-day-select').addEventListener('change', () => {
		if (state.hourly) renderHourly(state.hourly, parseInt($('#hourly-day-select').value, 10));
	});

	// Units dropdown
	const menuBtn = $('#units-button');
	const menu = $('#units-menu');
	menuBtn.addEventListener('click', () => {
		const open = !menu.classList.contains('open');
		menu.classList.toggle('open', open);
		menuBtn.setAttribute('aria-expanded', String(open));
	});
	document.addEventListener('click', (e) => {
		if (!menu.contains(e.target) && e.target !== menuBtn) {
			menu.classList.remove('open');
			menuBtn.setAttribute('aria-expanded', 'false');
		}
	});
	$$('.menu__item', menu).forEach((btn) => {
		btn.addEventListener('click', () => {
			const action = btn.dataset.action;
			const value = btn.dataset.value;
			if (action === 'system') {
				if (value === 'metric') state.units = { temp: 'c', wind: 'kmh', precip: 'mm' };
				if (value === 'imperial') state.units = { temp: 'f', wind: 'mph', precip: 'inch' };
			} else if (action === 'temp') state.units.temp = value;
			else if (action === 'wind') state.units.wind = value;
			else if (action === 'precip') state.units.precip = value;
			applyUnits();
		});
	});

	// Do an initial search (Berlin) for demo
	handleSearch('Berlin');
}

document.addEventListener('DOMContentLoaded', bindUI);
