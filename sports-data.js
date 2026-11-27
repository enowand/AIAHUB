/* AIA Hub sample sports content. Replace sample names, figures and notices later. */
(function () {
  const firstNames = ['Amara','Isaac','Samuel','Joel','Esther','Brian','Ruth','Grace','David','Mercy','Daniel','Faith','Kevin','Sarah','Moses','Peter','Janet','Martin','Rose','Patrick','Lydia','Allan','Joy','Dennis','Irene','Simon','Ethan','Agnes','Robert','Hellen','Andrew','Peace','Miriam','Charles','Ronald','Juliet','Timothy','Sylvia','Ben','Dorcas'];
  const lastNames = ['Okello','Tumusiime','Otim','Kato','Atim','Mugisha','Namara','Nalubega','Ssempala','Akello','Namusoke','Wekesa','Nambi','Byaruhanga','Auma','Okwir','Lwanga','Nakitto','Isabirye','Kiyingi','Nabirye','Mwesigwa','Kizza','Nansubuga','Akena','Mirembe','Kintu','Nabukeera','Lubega','Ategeka'];
  // Edit these labels and the per-sport stats arrays below to change the summary cards.
  const statLeaderLabels = {
    football:['Most appearances','Top scorer','Most clean sheets'],
    basketball:['Most games played','Top scorer','Most wins'],
    'table-tennis':['Most matches','Most sets won','Most active'],
    volleyball:['Most appearances','Most sets won','Most wins'],
    netball:['Most appearances','Top scorer','Most wins'],
    swimming:['Most active','Most personal bests','Most sessions'],
    chess:['Most active','Most matches','Most wins'],
  };
  // Add verified leader names here. Blank entries keep the current sample name.
  const statLeaderOverrides = {
    football:['','',''], basketball:['','',''], 'table-tennis':['','',''],
    volleyball:['','',''], netball:['','',''], swimming:['','',''], chess:['','','']
  };
  const sportProfiles = {
    football:{capacity:60, staff:['Coach Daniel Kato','Coach Ruth Namara','Coach David Mugisha'], assistants:['Assistant Grace Nalubega','Assistant Peter Otim'], radarAxes:['Finishing','Passing','Pace','Control','Defending','Stamina'], lineup:{type:'football', title:'Starting six', format:'6-a-side · 2-2-1', starters:6, reserveLabel:'Substitutes', roles:['Goalkeeper','Defender','Defender','Midfielder','Midfielder','Forward'], rows:[[5],[3,4],[1,2],[0]]}},
    basketball:{capacity:50, staff:['Coach Kevin Musoke','Coach Brenda Kyomuhendo'], assistants:['Assistant Moses Kizza','Assistant Joy Nakimuli'], radarAxes:['Shooting','Passing','Speed','Rebounds','Defense','Stamina'], lineup:{type:'basketball', title:'Starting five', format:'5 on court', starters:5, reserveLabel:'Bench', roles:['Point guard','Shooting guard','Small forward','Power forward','Centre'], rows:[[0,1],[2],[3,4]]}},
    'table-tennis':{capacity:24, staff:['Coach Lydia Namusoke','Coach Robert Byaruhanga'], assistants:['Assistant Ben Okwir','Assistant Jane Auma'], radarAxes:['Serve','Control','Footwork','Focus','Spin','Speed'], activity:{type:'table-tennis', title:'Match formats', description:'Sample singles and doubles pairings'}},
    volleyball:{capacity:40, staff:['Coach Ronald Lubega','Coach Dennis Okoth'], assistants:['Assistant Martin Isabirye','Assistant Charles Ssekito'], radarAxes:['Serving','Setting','Power','Blocking','Defense','Stamina'], lineup:{type:'volleyball', title:'Starting six', format:'6 on court', starters:6, reserveLabel:'Substitutes', roles:['Setter','Outside hitter','Middle blocker','Opposite','Outside hitter','Libero'], rows:[[0,1],[2,3],[4,5]]}},
    netball:{capacity:30, staff:['Coach Rose Auma','Coach Juliet Namatovu'], assistants:['Assistant Sylvia Akot','Assistant Joy Nakimuli'], radarAxes:['Shooting','Passing','Speed','Footwork','Defense','Teamwork'], lineup:{type:'netball', title:'Starting seven', format:'7 on court', starters:7, reserveLabel:'Substitutes', roles:['Goal shooter','Goal attack','Wing attack','Centre','Wing defence','Goal defence','Goal keeper'], rows:[[0,1],[2,3,4],[5,6]]}},
    swimming:{capacity:30, staff:['Coach Andrew Lwanga','Coach Agnes Nambi'], assistants:['Assistant Brian Kityo','Assistant Peace Atuhaire'], radarAxes:['Speed','Turns','Endurance','Technique','Starts','Finishes'], activity:{type:'swimming', title:'Race heat', description:'Sample swimmers arranged by lane'}},
    chess:{capacity:35, staff:['Coach Timothy Ssebuliba','Coach Irene Namugga'], assistants:['Assistant Simon Kizza','Assistant Grace Akello'], radarAxes:['Openings','Tactics','Strategy','Focus','Endgames','Time use'], activity:{type:'chess', title:'Tournament pairings', description:'Sample board draw for the next round'}},
  };
  const sports = [
    {id:'football', name:'Football', short:'Football', tone:'#ff5964', art:'assets/sport-thumbnails/football.png', motto:'Move together. Make every moment count.', groups:[['Senior boys',['Senior Boys A','Senior Boys B','Senior Boys C']],['Junior boys',['Junior Boys A','Junior Boys B']],['Girls',['Girls A','Girls B']]], unit:'Goals', leaderTitle:'Top scorers', chartDescription:'Goals by match, sample data', chartPeriod:'matches', stats:[['Matches played','18'],['Goals scored','42'],['Clean sheets','7']], positions:['Goalkeeper','Defender','Midfielder','Forward'], notices:['Training continues on the main field after classes.','Players should arrive 20 minutes before the next fixture.']},
    {id:'basketball', name:'Basketball', short:'Basketball', tone:'#ff9329', art:'assets/sport-thumbnails/basketball.png', motto:'Own the court. Rise as a team.', groups:[['Senior boys',['Senior Boys A','Senior Boys B']],['Junior boys',['Junior Boys A','Junior Boys B']],['Girls',['Girls A','Girls B']]], unit:'Points', leaderTitle:'Top scorers', chartDescription:'Points by match, sample data', chartPeriod:'matches', stats:[['Games played','12'],['Points scored','386'],['Wins','8']], positions:['Point guard','Shooting guard','Small forward','Power forward','Centre'], notices:['Open-court practice is after school on Friday.','Bring your team kit for the next friendly.']},
    {id:'table-tennis', name:'Table Tennis', short:'Table Tennis', tone:'#299bff', art:'assets/sport-thumbnails/table-tennis.png', motto:'Quick hands. Clear focus.', groups:[['Senior',['Senior A','Senior B']],['Junior',['Junior A','Junior B']],['Girls',['Girls A','Girls B']]], unit:'Wins', leaderTitle:'Top players', chartDescription:'Cumulative wins by match, sample data', chartPeriod:'matches', stats:[['Matches played','24'],['Sets won','51'],['Players active','18']], positions:['Singles','Doubles','Ranked 1','Ranked 2'], notices:['Shared paddles are available in the sports room.','Friendly matches begin after classes this week.']},
    {id:'volleyball', name:'Volleyball', short:'Volleyball', tone:'#ffd52e', art:'assets/sport-thumbnails/volleyball.png', motto:'Rise as one. Play every point.', groups:[['Senior boys',['Senior Boys A','Senior Boys B']],['Junior boys',['Junior Boys A','Junior Boys B']],['Girls',['Girls A','Girls B']]], unit:'Sets', leaderTitle:'Top players', chartDescription:'Sets won by match, sample data', chartPeriod:'matches', stats:[['Matches played','14'],['Sets won','29'],['Wins','9']], positions:['Setter','Outside hitter','Middle blocker','Opposite','Libero'], notices:['Practice is in the indoor court this week.','Bring knee pads if you have them.']},
    {id:'netball', name:'Netball', short:'Netball', tone:'#ff3ca7', art:'assets/sport-thumbnails/netball.png', motto:'Move together. Make every pass count.', groups:[['Senior girls',['Senior Girls A','Senior Girls B']],['Junior girls',['Junior Girls A','Junior Girls B']],['Mixed development',['Development A','Development B']]], unit:'Goals', leaderTitle:'Top scorers', chartDescription:'Goals by match, sample data', chartPeriod:'matches', stats:[['Matches played','16'],['Goals scored','284'],['Wins','11']], positions:['Goal shooter','Goal attack','Centre','Wing defence','Goal keeper'], notices:['Arrive in training kit and bring water.','Team bibs are ready for collection after lessons.']},
    {id:'swimming', name:'Swimming', short:'Swimming', tone:'#08cdbd', art:'assets/sport-thumbnails/swimming.png', motto:'Find your rhythm. Go the distance.', groups:[['Senior',['Senior A','Senior B']],['Junior',['Junior A','Junior B']],['Development',['Development A','Development B']]], unit:'Medals', leaderTitle:'Top swimmers', chartDescription:'Cumulative medals by meet, sample data', chartPeriod:'meets', stats:[['Swimmers','22'],['Personal bests','31'],['Training sessions','10']], positions:['Freestyle','Backstroke','Breaststroke','Butterfly','Medley'], notices:['Bring swim caps and towels to each session.','Inter-school gala entries close this Friday.']},
    {id:'chess', name:'Chess', short:'Chess', tone:'#9562ff', art:'assets/sport-thumbnails/chess.png', motto:'Think a move ahead. Keep learning.', groups:[['Senior',['Senior A','Senior B']],['Junior',['Junior A','Junior B']]], unit:'Points', leaderTitle:'Top players', chartDescription:'Cumulative points by tournament round, sample data', chartPeriod:'rounds', stats:[['Players active','16'],['Matches played','28'],['Games won','19']], positions:['Board 1','Board 2','Board 3','Board 4','Board 5'], notices:['Friendly tournament starts after school next Thursday.','Chess clocks are available from the staff room.']},
  ];

  const listedRosters = {
    football:[
      {name:'Christian Maichibi',number:'8',position:'Midfielder'},
      {name:'Theresa Alice Kwagala',number:'5',position:'Defender'},
      {name:'Nankundah Naomi Rodah',number:'6',position:'Defender'},
      {name:'Joel Mbabazi',number:'5',position:'Defender'},
      {name:'Gabriel Namakula',number:'44',position:'Fullback'},
      {name:'Ashly Ampumuza',number:'6',position:'Central defensive midfielder'},
      {name:'Shavazuri',number:'8',position:'Right back'},
      {name:'Lisa Mbabazi',number:'19',position:'Striker'},
      {name:'Lydia Jjjjore',number:'7',position:'Left winger'}
    ],
    basketball:[
      {name:'Glenn Peter',number:'21',position:'Small forward'},
      {name:'Prudence Chirabo',number:'10',position:'Guard'},
      {name:'Don Mark',number:'8',position:'Point guard / Shooting guard'},
      {name:'Christian Maichibi',number:'8',position:'Centre'},
      {name:'Shavazuri',number:'8',position:'Not specified'},
      {name:'Noella Nimaro',number:'77',position:'Centre'},
      {name:'Lisa Mbabazi',number:'19',position:'Shooting guard'},
      {name:'Stephanie Leka',number:'30',position:'Small forward'},
      {name:'Natalia Mar',number:'17',position:'Centre'},
      {name:'Lydia Jjjjore',number:'30',position:'Small forward / Point guard'}
    ],
    netball:[
      {name:'Daniela Bakunganye',number:'12',position:'Centre / Wing attack'},
      {name:'Melanie Ainomugisha',number:'9',position:'Goal keeper / Goal defence'},
      {name:'Melissa Nayebare',number:'8',position:'Goal attack / Goal shooter'},
      {name:'Rwabs Ainemabazi',number:'14',position:'Goal attack / Goal shooter / Wing attack'},
      {name:'Prudence Chirabo',number:'10',position:'Centre / Wing attack'},
      {name:'Jaydene Rose Nyemera',number:'3',position:'Wing defence / Goal keeper'},
      {name:'Darlene Ashaba',number:'00',position:'Defender / Goal keeper'},
      {name:'Danasha Atuheirwe',number:'12',position:'Centre / Wing attack / Wing defence'},
      {name:'Lydia Jjjjore',number:'1',position:'Centre / Goal attack'}
    ],
    volleyball:[
      {name:'Melanie Ainomugisha',number:'9',position:'Not specified'},
      {name:'Melissa Nayebare',number:'8',position:'Not specified'},
      {name:'Theresa Alice Kwagala',number:'5',position:'Not specified'},
      {name:'Nankundah Naomi Rodah',number:'6',position:'Position 4 · Receiver'},
      {name:'Joel Mbabazi',number:'3',position:'Setter'},
      {name:'Gabriel Namakula',number:'44',position:'Receiver'},
      {name:'Ashly Ampumuza',number:'—',position:'Not specified'},
      {name:'Shavazuri',number:'8',position:'Not specified'},
      {name:'Stephanie Murungi',number:'10',position:'Position 1 · Receiver'},
      {name:'Natalia Mar',number:'17',position:'Not specified'},
      {name:'Hollie Mikisa',number:'7',position:'Receiver'},
      {name:'Lydia Jjjjore',number:'6',position:'Receiver / Setter'}
    ],
    swimming:[
      {name:'Nankundah Naomi Rodah',number:'—',position:'Not specified'},
      {name:'Gabriel Namakula',number:'—',position:'Not specified'}
    ]
  };
  // Additional clearly legible entries transcribed from the supplied roster photos.
  const additionalRosters = {
    football:[
      {name:'Karsten Kambe',number:'3',position:'Right back'},
      {name:'Isaac Mikisa',number:'8',position:'Midfielder'},
      {name:'Abigail Laura',number:'6',position:'Defender'},
      {name:'Magisha Emmanuel',number:'10',position:'Winger'},
      {name:'Adonai Lutalo',number:'19',position:'Striker'},
      {name:'Elijah Jakisa',number:'7',position:'Central midfielder'},
      {name:'Shana Lindime',number:'9',position:'Striker'},
      {name:'Gamaliel Mwaka',number:'7',position:'Defender'},
      {name:'Mic Christian',number:'11',position:'Centre forward'},
      {name:'Israel Ryans',number:'10',position:'Right wing'},
      {name:'Roman Tyler',number:'7',position:'Striker'},
      {name:'Shaka Kristoff',number:'6',position:'Defender'},
      {name:'Luke Kato',number:'7',position:'Striker'},
      {name:'Eleanor Kirabo',number:'2',position:'Not specified'},
      {name:'Nancy',number:'2',position:'Not specified'},
      {name:'Johanne Eboa',number:'84',position:'Not specified'},
      {name:'Eden Manzi',number:'72',position:'Right wing'},
      {name:'Adino Rei',number:'4',position:'Defender'},
      {name:'Aiden Baraka',number:'7',position:'Left wing'},
      {name:'Adiela Kisakye',number:'1',position:'Goalkeeper'},
      {name:'Lovelyn Wendy',number:'5',position:'Defender'},
      {name:'Ethan Mubiru',number:'77',position:'Midfielder'},
      {name:'Aidan Samuel',number:'10',position:'Striker'},
      {name:'Ladasha Rita',number:'1',position:'Goalkeeper'},
      {name:'Mark Mawanda Samuel Kirabo',number:'19',position:'Not specified'},
      {name:'Marcus Kateregga',number:'25',position:'Right back'},
      {name:'Shayaan Royal',number:'29',position:'Striker'},
      {name:'Elisha Moses',number:'7',position:'Right winger'},
      {name:'Blessings Divine R.',number:'19',position:'Centre back'},
      {name:'Murungi Benjamin',number:'—',position:'Winger'},
      {name:'Enoch Wanda',number:'—',position:'Goalkeeper'}
    ],
    basketball:[
      {name:'Erin Kisigye Kirenga',number:'21',position:'Shooting guard'},
      {name:'Yaniv Dave',number:'27',position:'Small forward'},
      {name:'Malachi',number:'11',position:'Point guard'},
      {name:'Isaac Rukundo',number:'13',position:'Small forward'},
      {name:'Eden Manzi',number:'—',position:'Shooting guard'},
      {name:'Jediah Kisembo',number:'1',position:'Shooting guard'},
      {name:'Liam Mugisha',number:'30',position:'Point guard'},
      {name:'Nilam Tumwesigye',number:'23',position:'Big man'},
      {name:'Elijah Jakisa',number:'33',position:'Small forward'},
      {name:'Shayaan Royal',number:'29',position:'Point guard'},
      {name:'Lovelyn Wendy',number:'24',position:'Small forward'},
      {name:'Samson Perfect',number:'14',position:'Small forward'},
      {name:'Aidan Samuel',number:'24',position:'Small forward'},
      {name:'Roberta Able Karunga',number:'67',position:'Not specified'},
      {name:'Elisha Moses',number:'23',position:'Small forward'},
      {name:'Elijah Gero',number:'6',position:'Shooting guard'},
      {name:'Jayden Kigen',number:'0',position:'Power forward'},
      {name:'Elmir Mazima',number:'3',position:'Centre'},
      {name:'Mwesigwa Joshua',number:'13',position:'Shooting guard'},
      {name:'Mwesigwa Faith Persis',number:'17',position:'Small forward'},
      {name:'Shawn Israel',number:'17',position:'Small forward'},
      {name:'David T.',number:'17',position:'Shooting guard'},
      {name:'Loren Avery',number:'33',position:'Small forward'},
      {name:'Abba Kazora',number:'26',position:'Point guard'},
      {name:'Jae-Dan Kazora',number:'13',position:'Point guard'},
      {name:'Amanda Sheryl',number:'3',position:'Not specified'},
      {name:'Graciella Namuleme',number:'—',position:'Not specified'},,
      {name:'Ellene Siima',number:'9',position:'Not specified'},
      {name:'Eminat Eleazer',number:'—',position:'Not specified'},

    ],
    netball:[
      {name:'Aliyah Krystal',number:'07',position:'Wing attack / Centre'},
      {name:'Shalom Musige',number:'22',position:'Wing attack / Goal attack'},
      {name:'Naysa Akotem',number:'—',position:'Not specified'},
      {name:'Graciella Namuleme',number:'—',position:'Not specified'},,
      {name:'Shannon Darren',number:'—',position:'Not specified'},
      {name:'Briella Birungi',number:'—',position:'Not specified'},
      {name:'Eminat Eleazer',number:'—',position:'Not specified'},
      {name:'Ellene Siima',number:'9',position:'Not specified'},
      {name:'Ladasha Rita',number:'1',position:'Not specified'},
      {name:'Hadassah Nissi',number:'8',position:'Centre / Goal shooter'},
      {name:'Mwesigwa Faith Persis',number:'17',position:'Not specified'},
      {name:'Roberta Able Karunga',number:'67',position:'Goalkeeper'}
    ],
    volleyball:[
      {name:'Aquila Barata',number:'7',position:'Receiver'},
      {name:'David Joshua',number:'12',position:'Server'},
      {name:'Blessings Divine R.',number:'—',position:'Position 5 · Receiver'},
      {name:'Hailey Ineza',number:'16',position:'Receiver'},
      {name:'Ethan Mubiru',number:'77',position:'Setter'},
      {name:'Shalom Musige',number:'22',position:'Receiver'},
      {name:'Rhesa Peace K.',number:'—',position:'Setter / Receiver'},
      {name:'Marcus Kateregga',number:'5',position:'Attacker'},
      {name:'Mark Mawanda Samuel Kirabo',number:'19',position:'Not specified'},
      {name:'Ellene Siima',number:'9',position:'Not specified'},
      {name:'Eminat Eleazer',number:'—',position:'Not specified'},
      {name:'Murungi Benjamin',number:'—',position:'Attacker'},
      {name:'Ladasha Rita',number:'1',position:'Not specified'},
      {name:'Graciella Namuleme',number:'—',position:'Not specified'},
      {name:'Isaac Mikisa',number:'—',position:'Setter'},
      {name:'Ella Wanda',number:'—',position:'Not specified'},
      {name:'Enoch Wanda',number:'—',position:'Middle blocker'},
      {name:'Noella Nimaro',number:'—',position:'Not specified'},
      {name:'Stephanie Leka',number:'—',position:'Not specified'}
    ],
    swimming:[
      {name:'Rafaella Upendo',number:'—',position:'Not specified'},
      {name:'Tabitha Blessed',number:'—',position:'Not specified'},
      {name:'Naysa Akotem',number:'—',position:'Not specified'},
      {name:'Shiloh Aicala',number:'—',position:'Not specified'},
      {name:'Shiloh Amara',number:'—',position:'Not specified'},
      {name:'Cristabelle Upendo',number:'—',position:'Not specified'},
      {name:'Raphaela Blessing',number:'—',position:'Not specified'},
      {name:'Samson Perfect',number:'—',position:'Not specified'}
    ],
    chess:[
      {name:'Joshua Anthony',number:'—',position:'Not specified'},
      {name:'Adino Rei',number:'—',position:'Not specified'},
      {name:'Mark Mawanda Samuel Kirabo',number:'—',position:'Not specified'},
      {name:'Noel Mangeni',number:'—',position:'Not specified'},
      {name:'Zuriel',number:'—',position:'Not specified'}
    ],
    'table-tennis':[
      {name:'Mark Mawanda Samuel Kirabo',number:'19',position:'Not specified'},
      {name:'Ladasha Rita',number:'1',position:'Not specified'},
      {name:'Johnson Prince',number:'—',position:'Not specified'},
      {name:'Glenn Peter',number:'—',position:'Not specified'},
      {name:'Christian Maichibi',number:'—',position:'Not specified'},
      {name:'Enoch Wanda',number:'—',position:'Not specified'},
      {name:'Gabriel Namakula',number:'—',position:'Not specified'}
    ]
  };
  Object.keys(additionalRosters).forEach(function (sportId) {
    const roster = listedRosters[sportId] || (listedRosters[sportId] = []);
    const existingNames = new Set(roster.map(function (player) { return player.name.trim().toLowerCase(); }));
    additionalRosters[sportId].forEach(function (player) {
      const key = player.name.trim().toLowerCase();
      if (!existingNames.has(key)) {
        roster.push(player);
        existingNames.add(key);
      }
    });
  });
  function playerName(seed) { return firstNames[(seed * 7 + 3) % firstNames.length] + ' ' + lastNames[(seed * 11 + 2) % lastNames.length]; }
  function buildRoster(sport, teamIndex) {
    return Array.from({length:12}, function (_, index) {
      const seed = (sport.id.length * 17 + teamIndex * 13 + index * 5) % 97;
      const role = sport.lineup && sport.lineup.roles[index];
      const fallback = sport.positions.length ? sport.positions[index % sport.positions.length] : 'Performer';
      return {number:index + 1, name:playerName(seed), position:role || fallback};
    });
  }
  sports.forEach(function (sport) {
    const profile = sportProfiles[sport.id];
    sport.capacity = profile.capacity;
    sport.radarAxes = profile.radarAxes;
    sport.lineup = profile.lineup;
    sport.activity = profile.activity;
    sport.staff = profile.staff;
    sport.assistants = profile.assistants;
    // Keep the public data shape consistent with the detail-page renderer.
    // Existing entries use [group name, team names] pairs, so normalize them
    // before the roster builder and group/team selectors read them.
    sport.groups = sport.groups.map(function (group) {
      return Array.isArray(group)
        ? {name:group[0], teams:group[1]}
        : {name:group.name, teams:group.teams || []};
    });
    const listedPlayers = (listedRosters[sport.id] || []).map(function (player) {
      return {number:player.number || '—', name:player.name, position:player.position || 'Not specified'};
    });
    if (listedPlayers.length) {
      sport.groups.unshift({name:'Hub roster', teams:['Listed players']});
    }
    let serial = 0;
    sport.teams = sport.groups.reduce(function (all, group) {
      group.teams.forEach(function (teamName) {
        const teamIndex = serial++;
        const isNamedRoster = group.name === 'Hub roster';
        all.push({
          name:teamName,
          group:group.name,
          players:isNamedRoster ? listedPlayers : buildRoster(sport, teamIndex),
          coach:sport.staff[teamIndex % sport.staff.length],
          assistant:sport.assistants[teamIndex % sport.assistants.length],
          isNamedRoster:isNamedRoster
        });
      });
      return all;
    }, []);
    const samplePlayers = sport.teams.filter(function (team) { return !team.isNamedRoster; }).reduce(function (players, team) {
      return players.concat(team.players);
    }, []);
    sport.stats.forEach(function (stat, index) {
      const leaderIndex = (sport.id.length * 3 + index * 7) % samplePlayers.length;
      const manualLeader = (statLeaderOverrides[sport.id] || [])[index];
      stat.push(statLeaderLabels[sport.id][index], manualLeader || samplePlayers[leaderIndex].name);
    });
    sport.chart = Array.from({length:12}, function (_, month) {
      return 8 + ((month * 7 + sport.id.length * 5 + month * month) % 22);
    });
    sport.attendance = [
      {date:'Mon 10 Nov', present:10 + sport.id.length % 5, absent:2},
      {date:'Wed 12 Nov', present:9 + sport.id.length % 4, absent:3},
      {date:'Mon 17 Nov', present:11 + sport.id.length % 3, absent:1},
      {date:'Wed 19 Nov', present:8 + sport.id.length % 6, absent:2}
    ];
    sport.announcements = sport.notices.map(function (message, index) {
      return {date:index ? 'Thu 20 Nov' : 'Mon 17 Nov', message:message};
    });
  });
  window.AIA_SPORTS = sports;
}());
