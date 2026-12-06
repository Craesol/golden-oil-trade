// World map of export markets (d3 + world-atlas, countries 110m)
(function () {
  var el = document.getElementById('world-map');
  if (!el || !window.d3 || !window.topojson) return;

  var UK = document.documentElement.lang === 'uk';
  var ukNames = { '840': 'США', '124': 'Канада', '724': 'Іспанія', '250': 'Франція', '056': 'Бельгія', '276': 'Німеччина', '040': 'Австрія', '380': 'Італія', '300': 'Греція', '578': 'Норвегія', '376': 'Ізраїль', '784': 'ОАЕ', '178': 'Конго', '458': 'Малайзія' };
  var origin = { name: UK ? 'Україна (Чернівці)' : 'Ukraine (Chernivtsi)', coords: [25.94, 48.29] };
  // id = ISO 3166-1 numeric, as used by world-atlas
  var markets = [
    { name: 'USA', l: [9,4,"start"], id: '840', coords: [-98, 39] },
    { name: 'Canada', l: [9,4,"start"], id: '124', coords: [-100, 54] },
    { name: 'Spain', l: null, id: '724', coords: [-3.7, 40.4] },
    { name: 'France', l: null, id: '250', coords: [2.3, 46.6] },
    { name: 'Belgium', l: null, id: '056', coords: [4.5, 50.8] },
    { name: 'Germany', l: null, id: '276', coords: [10.4, 51.2] },
    { name: 'Austria', l: null, id: '040', coords: [14.5, 47.6] },
    { name: 'Italy', l: null, id: '380', coords: [12.5, 42.8] },
    { name: 'Greece', l: null, id: '300', coords: [22, 39.2] },
    { name: 'Norway', l: [9,-2,"start"], id: '578', coords: [9, 61] },
    { name: 'Israel', l: [-9,6,"end"], id: '376', coords: [35, 31.5] },
    { name: 'UAE', l: [9,4,"start"], id: '784', coords: [54.4, 24.2] },
    { name: 'Congo', l: [9,4,"start"], id: '178', coords: [15.3, -0.8] },
    { name: 'Malaysia', l: [9,4,"start"], id: '458', coords: [101.7, 3.6] }
  ];
  if (UK) markets.forEach(function (m) { m.name = ukNames[m.id] || m.name; });
  var ids = new Set(markets.map(function (m) { return m.id; }));

  // Zoom to the export area (North America → Malaysia, Norway → Congo) instead of the whole globe
  var W = 960, PAD = 18;
  var focus = { type: 'MultiPoint', coordinates: [[-126, 62], [-126, 22], [114, -9], [114, 62], [20, 66]] };
  var projection = d3.geoNaturalEarth1().rotate([-10, 0]).fitWidth(W - 2 * PAD, focus);
  var fb = d3.geoPath(projection).bounds(focus);
  var H = Math.round(fb[1][1] - fb[0][1] + 2 * PAD);
  projection.fitExtent([[PAD, PAD], [W - PAD, H - PAD]], focus);
  var svg = d3.select(el).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).attr('preserveAspectRatio', 'xMidYMid meet').style('overflow', 'hidden');
  var defs = svg.append('defs');
  var g1 = defs.append('linearGradient').attr('id', 'mk-fill').attr('x1', 0).attr('y1', 0).attr('x2', 1).attr('y2', 1);
  g1.append('stop').attr('offset', '0%').attr('stop-color', '#fdbb1a');
  g1.append('stop').attr('offset', '100%').attr('stop-color', '#ee8216');
  var g2 = defs.append('linearGradient').attr('id', 'arc-stroke').attr('gradientUnits', 'userSpaceOnUse').attr('x1', 0).attr('x2', W);
  g2.append('stop').attr('offset', '0%').attr('stop-color', '#ee8216');
  g2.append('stop').attr('offset', '100%').attr('stop-color', '#c45a08');

  var path = d3.geoPath(projection);

  svg.append('path').datum({ type: 'Sphere' }).attr('class', 'wm-sphere').attr('d', path);
  svg.append('path').datum(d3.geoGraticule10()).attr('class', 'wm-grid').attr('d', path);

  d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json').then(function (world) {
    var countries = topojson.feature(world, world.objects.countries).features;
    svg.insert('g', '.wm-arcs').attr('class', 'wm-countries').selectAll('path').data(countries).join('path')
      .attr('d', path)
      .attr('class', function (d) { return d.id === '804' ? 'wm-ua' : ids.has(d.id) ? 'wm-market' : 'wm-land'; });

    var o = projection(origin.coords);
    var arcs = svg.append('g').attr('class', 'wm-arcs');
    markets.forEach(function (m, i) {
      var p = projection(m.coords);
      var mx = (o[0] + p[0]) / 2, my = (o[1] + p[1]) / 2;
      var dist = Math.hypot(p[0] - o[0], p[1] - o[1]);
      var lift = Math.min(140, dist * 0.32);
      var d = 'M' + o[0] + ',' + o[1] + ' Q' + mx + ',' + (my - lift) + ' ' + p[0] + ',' + p[1];
      var a = arcs.append('path').attr('d', d).attr('class', 'wm-arc');
      var len = a.node().getTotalLength();
      a.attr('stroke-dasharray', len).attr('stroke-dashoffset', len)
        .style('animation', 'wm-draw 1.4s ' + (0.15 + i * 0.08) + 's cubic-bezier(.3,.7,.3,1) forwards');
    });

    var pins = svg.append('g').attr('class', 'wm-pins');
    markets.forEach(function (m, i) {
      var p = projection(m.coords);
      var gp = pins.append('g').attr('transform', 'translate(' + p[0] + ',' + p[1] + ')').attr('class', 'wm-pin')
        .style('animation-delay', (0.9 + i * 0.08) + 's');
      gp.append('title').text(m.name);
      gp.append('circle').attr('r', 11).attr('class', 'wm-pulse').style('animation-delay', (i * 0.25) + 's');
      gp.append('circle').attr('r', 5.5).attr('class', 'wm-dot');
      if (m.l) gp.append('text').attr('x', m.l[0]).attr('y', m.l[1]).attr('text-anchor', m.l[2]).text(m.name);
    });

    var eu = projection([-14, 46]);
    svg.append('text').attr('class', 'wm-eu').attr('x', eu[0]).attr('y', eu[1]).attr('text-anchor', 'end').text(UK ? 'Європа: 7 країн' : 'Europe: 7 countries');
    var go = svg.append('g').attr('class', 'wm-origin').attr('transform', 'translate(' + o[0] + ',' + o[1] + ')');
    go.append('title').text(origin.name);
    go.append('circle').attr('r', 16).attr('class', 'wm-pulse ua');
    go.append('circle').attr('r', 8).attr('class', 'wm-dot ua');
  }).catch(function () { el.classList.add('wm-failed'); });
})();
