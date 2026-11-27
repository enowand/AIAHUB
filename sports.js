(function () {
  'use strict';
  const sports = window.AIA_SPORTS || [];
  const toast = document.getElementById('toast');
  let selectedGroup = 0;
  let selectedTeam = 0;

  const PUBLIC_SPORTS_KEY = 'aia-coach-public-sports';
  let publicSportsRequested = false;

  function applyPublicSportRecord(record) {
    const sport = sports.find(function (item) { return item.id === record.sport_id; });
    if (!sport) return;
    const namedRoster = sport.teams && sport.teams.find(function (team) { return team.isNamedRoster; });
    if (namedRoster && Array.isArray(record.players)) {
      namedRoster.players = record.players.map(function (player) {
        return { name:String(player.name || ''), number:String(player.number == null ? '' : player.number), position:String(player.position || '') };
      });
    }
    if (Array.isArray(record.stats)) {
      sport.stats = record.stats.slice(0, 3).map(function (row, index) {
        const base = sport.stats[index] || ['', '', 'Leader', ''];
        return [String(row[0] == null ? base[0] : row[0]), String(row[1] == null ? base[1] : row[1]), String(row[2] == null ? base[2] : row[2]), String(row[3] == null ? base[3] : row[3])];
      });
    }
  }

  function applySavedPublicSports() {
    try {
      const cached = JSON.parse(localStorage.getItem(PUBLIC_SPORTS_KEY) || '{}');
      Object.keys(cached).forEach(function (sportId) {
        if (cached[sportId]) applyPublicSportRecord({ sport_id:sportId, players:cached[sportId].players, stats:cached[sportId].stats });
      });
    } catch (_) {}
  }

  function loadSharedPublicSports(auth) {
    const client = auth && auth.client || window.AIA_AUTH && window.AIA_AUTH.client;
    if (!client || typeof client.from !== 'function' || publicSportsRequested) return;
    publicSportsRequested = true;
    client.from('coach_public_sports').select('sport_id,players,stats')
      .then(function (result) {
        if (result.error || !Array.isArray(result.data)) return;
        let cached = {};
        try { cached = JSON.parse(localStorage.getItem(PUBLIC_SPORTS_KEY) || '{}'); } catch (_) {}
        result.data.forEach(function (record) {
          applyPublicSportRecord(record);
          cached[record.sport_id] = { players:record.players, stats:record.stats };
        });
        try { localStorage.setItem(PUBLIC_SPORTS_KEY, JSON.stringify(cached)); } catch (_) {}
        renderCategories();
        if (document.getElementById('sport-detail')) renderDetail();
      })
      .catch(function () {});
  }

  applySavedPublicSports();
  document.addEventListener('aia:auth-ready', function (event) { loadSharedPublicSports(event.detail); });

  function safe(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[character];
    });
  }
  function notify(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(notify.timer);
    notify.timer = setTimeout(function () { toast.classList.remove('show'); }, 3400);
  }
  function card(sport, index) {
    return '<a class="sport-tile" href="' + safe(sport.id) + '.html" style="--tile-tone:' + safe(sport.tone) + '"><div class="sport-art"><span class="sport-index">0' + (index + 1) + '</span><img src="' + safe(sport.art) + '" alt="" loading="lazy"></div><div class="sport-card-copy"><div><h3>' + safe(sport.name) + '</h3><p>' + safe(sport.motto) + '</p></div><span class="sport-card-arrow" aria-hidden="true">↗</span></div></a>';
  }
  function renderCategories() {
    const grid = document.getElementById('sport-grid');
    if (grid && sports.length) grid.innerHTML = sports.map(card).join('');
  }
  function radarChart(sport, team) {
    if (team.isNamedRoster) {
      return '<div class="empty-state roster-footnote" role="status" style="margin:0;padding:20px;text-align:left"><strong>Performance data is not available yet.</strong><p>Ratings will appear when verified statistics are added.</p></div>';
    }
    const colors = ['#ffd52e','#16ddd2','#ff3297','#00d47b','#ad42ef'];
    const players = team.players.slice(0, 5);
    const metricLabels = sport.radarAxes || ['Skill','Control','Speed','Focus','Technique','Stamina'];
    const axes = metricLabels.length;
    const cx = 320, cy = 250, radius = 158, max = 100;
    function point(index, value, extraRadius) {
      const angle = (-90 + index * 360 / axes) * Math.PI / 180;
      const r = extraRadius == null ? value / max * radius : extraRadius;
      return {x:cx + Math.cos(angle) * r, y:cy + Math.sin(angle) * r};
    }
    const rings = [20,40,60,80,100].map(function (value) {
      const points = Array.from({length:axes}, function (_, index) {
        const p = point(index, value);
        return p.x + ',' + p.y;
      }).join(' ');
      return '<polygon class="radar-grid" points="' + points + '"/>';
    }).join('');
    const spokes = Array.from({length:axes}, function (_, index) {
      const p = point(index, max);
      return '<line class="radar-spoke" x1="' + cx + '" y1="' + cy + '" x2="' + p.x + '" y2="' + p.y + '"/>';
    }).join('');
    const axisLabels = Array.from({length:axes}, function (_, index) {
      const p = point(index, max, radius + 20);
      const anchor = p.x < cx - 8 ? 'end' : (p.x > cx + 8 ? 'start' : 'middle');
      return '<text class="chart-label radar-axis-label" x="' + p.x + '" y="' + (p.y + 3) + '" text-anchor="' + anchor + '">' + safe(metricLabels[index]) + '</text>';
    }).join('');
    const series = players.map(function (player, seriesIndex) {
      const values = Array.from({length:axes}, function (_, metric) {
        return 42 + ((metric * 17 + seriesIndex * 13 + sport.id.length * 9 + metric * metric + team.name.length) % 52);
      }).join(' ');
      const coordinates = values.split(' ').map(function (value, index) {
        const p = point(index, Number(value));
        return p.x + ',' + p.y;
      });
      const markers = coordinates.map(function (coordinate) {
        const pair = coordinate.split(',');
        return '<circle class="radar-marker" cx="' + pair[0] + '" cy="' + pair[1] + '" r="2.8" fill="' + colors[seriesIndex] + '"/>';
      }).join('');
      return '<polygon class="radar-series" points="' + coordinates.join(' ') + '" stroke="' + colors[seriesIndex] + '" fill="' + colors[seriesIndex] + '"/>' + markers;
    }).join('');
    const legend = players.map(function (player, index) { return '<span><i style="--legend-color:' + colors[index] + '"></i>' + safe(player.name) + '</span>'; }).join('');
    return '<div class="chart-wrap"><svg class="performance-chart radar-chart" viewBox="0 0 640 500" role="img" aria-label="Radar chart with markers comparing ' + safe(axes) + ' skill areas for five sample players in ' + safe(team.name) + '">' + rings + spokes + axisLabels + series + '</svg><div class="chart-legend">' + legend + '</div><p class="sample-data">Sample skill ratings across ' + safe(axes) + ' areas · ' + safe(team.name) + '</p></div>';
  }
  function groupCards(sport) {
    return sport.groups.map(function (group, index) {
      const count = group.teams.length;
      const players = sport.teams.filter(function (team) { return team.group === group.name; }).reduce(function (sum, team) { return sum + team.players.length; }, 0);
      const summary = group.name === 'Hub roster'
        ? players + ' listed ' + (players === 1 ? 'player' : 'players')
        : count + ' ' + (count === 1 ? 'team' : 'teams') + ' · ' + players + ' players';
      return '<button type="button" class="select-card" data-group-index="' + index + '" aria-pressed="' + (selectedGroup === index) + '"><strong>' + safe(group.name) + '</strong><span>' + summary + '</span></button>';
    }).join('');
  }
  function teamCards(sport) {
    const group = sport.groups[selectedGroup];
    return group.teams.map(function (name) {
      const index = sport.teams.findIndex(function (team) { return team.name === name; });
      const team = sport.teams[index];
      const summary = team.isNamedRoster
        ? team.players.length + ' listed ' + (team.players.length === 1 ? 'player' : 'players')
        : team.players.length + ' sample players · sport cap ' + safe(sport.capacity);
      return '<button type="button" class="select-card" data-team-index="' + index + '" aria-pressed="' + (selectedTeam === index) + '"><strong>' + safe(team.name) + '</strong><span>' + summary + '</span></button>';
    }).join('');
  }
  function playerRows(players) {
    const positionCodes = {
      'Goalkeeper':'GK','Goal keeper':'GK','Goal defence':'GD','Defender':'DF','Midfielder':'MF','Forward':'FW',
      'Point guard':'PG','Shooting guard':'SG','Small forward':'SF','Power forward':'PF','Centre':'C','Center':'C','Guard':'G',
      'Fullback':'FB','Striker':'ST','Right back':'RB','Left winger':'LW','Central defensive midfielder':'CDM',
      'Singles':'SGL','Doubles':'DBL','Ranked 1':'R1','Ranked 2':'R2','Setter':'SET','Receiver':'REC',
      'Outside hitter':'OH','Middle blocker':'MB','Opposite':'OP','Libero':'LIB',
      'Goal shooter':'GS','Goal attack':'GA','Wing attack':'WA','Wing defence':'WD','Freestyle':'FR',
      'Backstroke':'BK','Breaststroke':'BR','Butterfly':'BF','Medley':'IM',
      'Board 1':'B1','Board 2':'B2','Board 3':'B3','Board 4':'B4','Board 5':'B5',
      'Lane 1':'L1','Lane 2':'L2','Lane 3':'L3','Lane 4':'L4','Lane 5':'L5','Lane 6':'L6',
      'Position 1':'P1','Position 4':'P4','Not specified':'—',
      'Front left':'FL','Front centre':'FC','Front right':'FR','Middle left':'ML','Middle right':'MR','Back left':'BL','Back centre':'BC','Back right':'BR'
    };
    return players.map(function (player) {
      const position = player.position || 'Not specified';
      const code = position.split(/\s*\/\s*|\s*·\s*/).map(function (part) {
        return positionCodes[part] || part.split(/\s+/).map(function (word) { return word.charAt(0); }).join('').toUpperCase();
      }).join('/');
      const number = player.number == null || player.number === '' ? '—' : player.number;
      const numberLabel = String(number) === '—' ? 'Sports number not provided' : 'Player number ' + number;
      return '<li class="roster-row"><span class="player-number" aria-label="' + safe(numberLabel) + '">' + safe(number) + '</span><strong class="player-name">' + safe(player.name) + '</strong><span class="player-position" title="' + safe(position) + '" aria-label="Position: ' + safe(position) + '"><b>' + safe(code) + '</b><span>' + safe(position) + '</span></span></li>';
    }).join('');
  }
  function shortPosition(role) {
    const codes = {
      'Goalkeeper':'GK','Goal keeper':'GK','Defender':'DEF','Midfielder':'MID','Forward':'FWD',
      'Point guard':'PG','Shooting guard':'SG','Small forward':'SF','Power forward':'PF','Centre':'C',
      'Setter':'SET','Outside hitter':'OH','Middle blocker':'MB','Opposite':'OP','Libero':'LIB',
      'Goal shooter':'GS','Goal attack':'GA','Wing attack':'WA','Wing defence':'WD','Goal defence':'GD',
      'Singles 1':'S1','Singles 2':'S2','Doubles A':'DA','Doubles B':'DB',
      'Lane 1':'L1','Lane 2':'L2','Lane 3':'L3','Lane 4':'L4','Lane 5':'L5','Lane 6':'L6',
      'Board 1':'B1','Board 2':'B2','Board 3':'B3','Board 4':'B4','Board 5':'B5',
      'Front left':'FL','Front centre':'FC','Front right':'FR','Middle left':'ML','Middle right':'MR','Back left':'BL','Back centre':'BC','Back right':'BR'
    };
    return codes[role] || role.split(/\s+/).map(function (word) { return word.charAt(0); }).join('').toUpperCase().slice(0, 3);
  }
  function listedRosterMarkup(sport, team) {
    const count = team.players.length;
    return '<section class="roster-panel listed-roster-panel" aria-label="' + safe(sport.name) + ' listed player roster"><div class="roster-head"><div><p class="eyebrow">Hub roster</p><h3>Listed players</h3></div><span>' + count + ' ' + (count === 1 ? 'athlete' : 'athletes') + '</span></div><p class="panel-subtitle">Player details provided for ' + safe(sport.name) + '. A dash means a position or sports number was not supplied.</p><ul class="roster-list">' + playerRows(team.players) + '</ul><p class="roster-footnote">Please confirm any spelling or role that needs correction.</p></section>';
  }
  function lineupMarkup(sport, team) {
    const config = sport.lineup || {type:'individual', title:'Team order', format:'Squad', starters:5, reserveLabel:'Reserves', roles:[], rows:[]};
    const starters = team.players.slice(0, config.starters);
    const formationRows = config.rows && config.rows.length ? config.rows : [starters.map(function (_, index) { return index; })];
    const formation = formationRows.map(function (row, rowIndex) {
      const players = row.map(function (index) {
        const player = starters[index];
        if (!player) return '';
        const role = config.roles[index] || player.position;
        return '<li class="formation-player"><span class="formation-number">' + safe(player.number) + '</span><strong>' + safe(player.name) + '</strong><small>' + safe(shortPosition(role)) + '</small></li>';
      }).join('');
      return '<ol class="formation-row formation-row-' + (rowIndex + 1) + '">' + players + '</ol>';
    }).join('');
    const reserves = team.players.slice(config.starters);
    const stageLabel = sport.id === 'football' ? 'Football pitch lineup' : (sport.id === 'swimming' ? 'Swimming lane order' : (sport.id === 'chess' ? 'Chess board order' : (sport.id === 'table-tennis' ? 'Table tennis match order' : (sport.id === 'aerobics' ? 'Aerobics routine formation' : sport.name + ' court lineup'))));
    return '<section class="roster-panel lineup-panel" aria-label="' + safe(team.name) + ' lineup"><div class="roster-head"><div><p class="eyebrow">' + safe(config.title) + '</p><h3>' + safe(team.name) + '</h3></div><span>' + safe(config.format) + ' · sport cap ' + safe(sport.capacity) + '</span></div><div class="staff-row"><span><small>Coach</small><strong>' + safe(team.coach) + '</strong></span><span><small>Assistant coach</small><strong>' + safe(team.assistant) + '</strong></span></div><div class="formation-stage formation-stage-type-' + safe(config.type) + ' formation-stage-' + safe(sport.id) + '" aria-label="' + safe(stageLabel) + '"><div class="formation-markings" aria-hidden="true"><span class="field-box field-box-top"></span><span class="field-box field-box-bottom"></span></div>' + formation + '</div><div class="bench-block"><div class="bench-heading"><h4>' + safe(config.reserveLabel) + '</h4><span>' + reserves.length + ' sample players</span></div><ul class="roster-list">' + playerRows(reserves) + '</ul><p class="roster-footnote">Players are placed by their starting roles; the list below shows the substitutes or remaining squad.</p></div></section>';
  }
  function activityMarkup(sport, team) {
    const activity = sport.activity || {type:'activity', title:'Team activities', description:'Training information and participant details'};
    const staff = '<div class="staff-row"><span><small>Coach</small><strong>' + safe(team.coach) + '</strong></span><span><small>Assistant coach</small><strong>' + safe(team.assistant) + '</strong></span></div>';
    if (activity.type === 'table-tennis') {
      function side(players, title) {
        return '<div class="match-side"><b>' + safe(title) + '</b>' + players.map(function (player) { return '<span><i>' + safe(player.number) + '</i>' + safe(player.name) + '</span>'; }).join('') + '</div>';
      }
      const p = team.players;
      return '<section class="roster-panel activity-panel"><div class="roster-head"><div><p class="eyebrow">' + safe(activity.title) + '</p><h3>' + safe(team.name) + '</h3></div><span>Sport cap ' + safe(sport.capacity) + '</span></div><p class="panel-subtitle">' + safe(activity.description) + '</p>' + staff + '<div class="match-format-grid"><article class="match-format"><h4>Doubles <span>2 vs 2</span></h4><div class="matchup">' + side(p.slice(0, 2), 'Pair A') + '<b class="versus">VS</b>' + side(p.slice(2, 4), 'Pair B') + '</div></article><article class="match-format"><h4>Singles <span>1 vs 1</span></h4><div class="matchup">' + side(p.slice(4, 5), 'Player A') + '<b class="versus">VS</b>' + side(p.slice(5, 6), 'Player B') + '</div></article></div></section>';
    }
    if (activity.type === 'swimming') {
      const swimmers = team.players.slice(0, 6).map(function (player, index) {
        return '<li class="lane-row"><span class="lane-number">Lane ' + (index + 1) + '</span><strong>' + safe(player.name) + '</strong><small>' + safe(player.position) + '</small></li>';
      }).join('');
      return '<section class="roster-panel activity-panel"><div class="roster-head"><div><p class="eyebrow">' + safe(activity.title) + '</p><h3>' + safe(team.name) + '</h3></div><span>Meet entry · cap ' + safe(sport.capacity) + '</span></div><p class="panel-subtitle">' + safe(activity.description) + '</p>' + staff + '<ol class="lane-sheet">' + swimmers + '</ol></section>';
    }
    if (activity.type === 'chess') {
      const players = team.players.slice(0, 10);
      const boards = Array.from({length:5}, function (_, index) {
        return '<tr><td>Board ' + (index + 1) + '</td><td>' + safe(players[index * 2] ? players[index * 2].name : 'Open board') + '</td><td>' + safe(players[index * 2 + 1] ? players[index * 2 + 1].name : 'Open board') + '</td></tr>';
      }).join('');
      return '<section class="roster-panel activity-panel"><div class="roster-head"><div><p class="eyebrow">' + safe(activity.title) + '</p><h3>' + safe(team.name) + '</h3></div><span>Round draw · cap ' + safe(sport.capacity) + '</span></div><p class="panel-subtitle">' + safe(activity.description) + '</p>' + staff + '<div class="draw-table-wrap"><table class="draw-table"><thead><tr><th>Board</th><th>White</th><th>Black</th></tr></thead><tbody>' + boards + '</tbody></table></div></section>';
    }
    const plan = [['01','Warm up','10 min','Mobility and easy cardio'],['02','Learn the routine','20 min','Step patterns, rhythm and coordination'],['03','Full run-through','15 min','Perform the routine together'],['04','Cool down','5 min','Stretch and reset']].map(function (item) {
      return '<article class="session-step"><span>' + item[0] + '</span><div><h4>' + item[1] + '<small>' + item[2] + '</small></h4><p>' + item[3] + '</p></div></article>';
    }).join('');
    return '<section class="roster-panel activity-panel"><div class="roster-head"><div><p class="eyebrow">' + safe(activity.title) + '</p><h3>' + safe(team.name) + '</h3></div><span>24 participant cap</span></div><p class="panel-subtitle">' + safe(activity.description) + '</p>' + staff + '<div class="session-plan">' + plan + '</div></section>';
  }
  function renderTeams(sport) {
    const roster = sport.teams.find(function (team) { return team.isNamedRoster; });
    if (!roster) return '<section class="roster-panel listed-roster-panel"><div class="roster-head"><div><p class="eyebrow">Hub roster</p><h3>Listed players</h3></div><span>0 athletes</span></div><p class="panel-subtitle">No player entries are listed yet.</p></section>';
    return listedRosterMarkup(sport, roster);
  }
  function attendanceRows(sport) {
    return sport.attendance.map(function (row) {
      const total = row.present + row.absent;
      const rate = Math.round(row.present / total * 100);
      return '<tr><td>' + safe(row.date) + '</td><td>' + row.present + '</td><td>' + row.absent + '</td><td><div class="attendance-track" aria-label="' + rate + '% attendance"><span style="width:' + rate + '%"></span></div></td></tr>';
    }).join('');
  }
  function detailMarkup(sport) {
    return '<article class="sport-detail" style="--sport-tone:' + safe(sport.tone) + '"><section class="sport-banner"><img class="sport-banner-art" src="' + safe(sport.art) + '" alt="" aria-hidden="true"><div class="sport-banner-copy"><p class="eyebrow">AIA school sports · season overview</p><h1>' + safe(sport.name) + '</h1><p class="sport-motto">' + safe(sport.motto) + '</p><div class="banner-rule"></div></div></section>' +
      '<section class="registration-card" id="registration"><div class="registration-heading"><h2 class="panel-title">Register</h2><p>Send a request and the coach will place you in the right squad.</p></div><form class="registration-form" id="registration-form"><label>Your name<input name="name" autocomplete="name" placeholder="Full name" required></label><label>Email address<input name="email" type="email" autocomplete="email" placeholder="you@school.edu" required></label><button class="gradient-button" type="submit">Request to join <span>→</span></button></form></section>' +
      '<section class="stat-strip" aria-label="' + safe(sport.name) + ' summary statistics">' + sport.stats.map(function (stat) { return '<article class="stat-item"><div class="stat-top"><span class="stat-label">' + safe(stat[0]) + '</span><strong class="stat-value">' + safe(stat[1]) + '</strong></div><div class="stat-leader"><span>' + safe(stat[2] || 'Leader') + '</span><strong>' + safe(stat[3] || 'Team player') + '</strong></div></article>'; }).join('') + '</section>' +
      '<section class="sport-dashboard-grid"><section class="detail-panel"><div class="panel-heading"><div><h2 class="panel-title">Squad skill profile</h2><p class="panel-subtitle">Sample player ratings across key areas</p></div><span class="sample-data">Radar · markers</span></div><div id="performance-chart"></div></section></section><div id="team-browser"></div><div class="detail-columns"><section class="detail-panel"><h2 class="panel-title">Attendance</h2><p class="panel-subtitle">Recent team sessions · sample figures</p><table class="attendance-table"><thead><tr><th>Date</th><th>Present</th><th>Absent</th><th>Rate</th></tr></thead><tbody>' + attendanceRows(sport) + '</tbody></table></section>' +
      '<section class="detail-panel"><h2 class="panel-title">Announcements</h2><p class="panel-subtitle">What the team should know</p><div class="notice-list">' + sport.announcements.map(function (notice) { return '<article class="notice"><time>' + safe(notice.date) + '</time><p>' + safe(notice.message) + '</p></article>'; }).join('') + '</div></section></div></article>';
  }
  function renderDetail() {
    const host = document.getElementById('sport-detail-content');
    if (!host) return;
    const params = new URLSearchParams(location.search);
    const requestedSport = document.body.dataset.sportPage || params.get('sport') || params.get('category') || params.get('page') || location.pathname.split('/').pop().replace(/\.html?$/i, '');
    const id = String(requestedSport || '').trim().toLowerCase().replace(/[\s_]+/g, '-');
    const sport = sports.find(function (item) { return item.id === id; });
    if (!sport) {
      host.innerHTML = '<section class="detail-panel empty-state"><p class="eyebrow">AIA school sports</p><h1>Pick a sport to explore</h1><p class="panel-subtitle">Choose one of the categories to open its teams and updates.</p><a class="gradient-button" href="sports.html">Browse categories →</a></section>';
      return;
    }
    document.title = sport.name + ' | AIA Hub';
    selectedGroup = 0;
    selectedTeam = 0;
    host.innerHTML = detailMarkup(sport);
    const drawTeam = function () {
      document.getElementById('team-browser').innerHTML = renderTeams(sport);
      document.querySelectorAll('[data-group-index]').forEach(function (button) {
        button.addEventListener('click', function () {
          selectedGroup = Number(button.dataset.groupIndex);
          selectedTeam = sport.teams.findIndex(function (item) { return item.group === sport.groups[selectedGroup].name; });
          drawTeam();
        });
      });
      document.querySelectorAll('[data-team-index]').forEach(function (button) {
        button.addEventListener('click', function () { selectedTeam = Number(button.dataset.teamIndex); drawTeam(); });
      });
      const selected = sport.teams[selectedTeam];
      document.getElementById('performance-chart').innerHTML = radarChart(sport, selected);
    };
    drawTeam();

    const regForm = document.getElementById('registration-form');

    function prefillRegistration(authDetail) {
      const user = authDetail?.user || window.AIA_AUTH?.user;
      if (!user || !regForm) return;
      const nameInput = regForm.querySelector('[name="name"]');
      const emailInput = regForm.querySelector('[name="email"]');
      if (nameInput && !nameInput.value && user.user_metadata?.full_name) {
        nameInput.value = user.user_metadata.full_name;
      }
      if (emailInput && !emailInput.value && user.email) {
        emailInput.value = user.email;
      }
    }

    prefillRegistration();
    document.addEventListener('aia:auth-ready', function (e) {
      prefillRegistration(e.detail);
    });

    regForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      const auth = window.AIA_AUTH || {};
      if (!auth.client || !auth.user) {
        const next = encodeURIComponent(location.pathname.split('/').pop() + location.search + '#registration');
        window.location.href = 'auth.html?mode=login&next=' + next;
        return;
      }

      const formData = new FormData(regForm);
      const fullName = String(formData.get('name') || '').trim();
      const email = String(formData.get('email') || '').trim();
      const submitBtn = regForm.querySelector('button[type="submit"]');
      submitBtn.disabled = true;

      try {
        const { error } = await auth.client.from('sport_registrations').insert({
          user_id: auth.user.id,
          sport_id: sport.id,
          sport_name: sport.name,
          full_name: fullName,
          email: email,
          status: 'pending'
        });
        if (error) throw error;
        notify('Request sent for ' + sport.name + '! Your coach will review it.');
        regForm.reset();
        prefillRegistration();
      } catch (err) {
        notify(err.message || 'Could not submit registration. Make sure the sport_registrations table exists in Supabase.');
      } finally {
        submitBtn.disabled = false;
      }
    });
  }
  document.addEventListener('DOMContentLoaded', function () {
    renderCategories();
    renderDetail();
  });
}());
