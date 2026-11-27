(function () {
  'use strict';

  /*
   * PHOTO SETUP
   * Images in the sports folders below are loaded into their collections.
   * Add future images to the matching folder and include their file names in
   * photoFolders. Videos can be added to a collection's videos list:
   * videos: [{ src: 'assets/Sports/Socuer/final-highlights.mp4', caption: 'Final highlights' }]
   *
   * Leave photos: [] while the collection is waiting for pictures. The page
   * displays a designed placeholder instead of an empty photo area.
   */
  const collections = [
    {
      id: 'football',
      name: 'Football',
      type: 'Sport collection',
      group: 'sports',
      accent: '#00d477',
      poster: 'assets/sport-football.svg',
      thumbnail: 'assets/Sports/Socuer/5O9A4554.jpg',
      label: 'On the field',
      description: 'Match days, team moments and life around the pitch.',
      photos: []
    },
    {
      id: 'basketball',
      name: 'Basketball',
      type: 'Sport collection',
      group: 'sports',
      accent: '#ff8a24',
      poster: 'assets/sport-basketball.svg',
      thumbnail: 'assets/Sports/Basket%20ball/5O9A4365.jpg',
      label: 'On the court',
      description: 'Practice, games and the moments between the points.',
      photos: []
    },
    {
      id: 'table-tennis',
      name: 'Table tennis',
      type: 'Sport collection',
      group: 'sports',
      accent: '#299bff',
      poster: 'assets/sport-table-tennis.svg',
      thumbnail: 'assets/Sports/Table%20tennis/5O9A4445.jpg',
      label: 'Quick play',
      description: 'Rallies, tournaments and table tennis team moments.',
      photos: []
    },
    {
      id: 'volleyball',
      name: 'Volleyball',
      type: 'Sport collection',
      group: 'sports',
      accent: '#ffd52e',
      poster: 'assets/sport-volleyball.svg',
      thumbnail: 'assets/Sports/Volley%20ball/5O9A4306.jpg',
      label: 'Above the net',
      description: 'Serve, set and support each other through every rally.',
      photos: []
    },
    {
      id: 'netball',
      name: 'Netball',
      type: 'Sport collection',
      group: 'sports',
      accent: '#ff4da6',
      poster: 'assets/sport-netball.svg',
      thumbnail: 'assets/Sports/netball/5O9A4360.jpg',
      label: 'On the court',
      description: 'Teamwork, movement and match day memories.',
      photos: []
    },
    {
      id: 'swimming',
      name: 'Swimming',
      type: 'Sport collection',
      group: 'sports',
      accent: '#00d6c4',
      poster: 'assets/sport-swimming.svg',
      thumbnail: 'assets/Sports/Swimming/5O9A4386.jpg',
      label: 'In the pool',
      description: 'Meet highlights, training and swimmers in action.',
      photos: []
    },
    {
      id: 'chess',
      name: 'Chess',
      type: 'Sport collection',
      group: 'sports',
      accent: '#8b5cf6',
      poster: 'assets/sport-chess.svg',
      thumbnail: 'assets/Sports/chees/5O9A4265.jpg',
      label: 'Think ahead',
      description: 'Tournament games, close finishes and clever moves.',
      photos: []
    },
    {
      id: 'easc-convention',
      name: 'EASC Convention',
      type: 'School collection',
      group: 'community',
      accent: '#bd8cff',
      poster: '',
      thumbnail: 'assets/Sports/easc/easc-convention-group.jpg',
      label: 'Convention',
      description: 'Photographs and memories from the EASC Convention.',
      photos: []
    },

    {
      id: 'school-events',
      name: 'School events',
      type: 'School collection',
      group: 'community',
      accent: '#f7b955',
      poster: '',
      thumbnail: 'assets/Sports/events/asifiwe%203.jpg',
      label: 'School life',
      description: 'A separate album for school celebrations and events.',
      photos: []
    },
    {
      id: 'all-photos',
      name: 'All Photos',
      type: 'Complete gallery',
      group: 'community',
      accent: '#89a7ff',
      poster: '',
      thumbnail: 'assets/Sports/easc/conv8.jpeg',
      label: 'Every collection',
      description: 'Every photo from sports, the EASC Convention and school events in one place.',
      photos: []
    }
  ];

  const photoFolders = {
  "football": [
    {
      "folder": "assets/Sports/Socuer",
      "files": [
        "484141494_1222098243255632_6802775373894102454_n.jpg",
        "486106731_1232054792259977_8856936265251322225_n.jpg",
        "486298093_1234624522003004_2499258342998165705_n.jpg",
        "486644447_1234624392003017_1606942512983209258_n.jpg",
        "486669081_1234624288669694_2348745473170647073_n.jpg",
        "490065713_1252092530256203_86090752768904645_n.jpg",
        "490097275_1252207216911401_9094779480483066843_n.jpg",
        "490879977_1256989443099845_2318531354617473213_n.jpg",
        "496309019_1282652477200208_7786828444508158152_n.jpg",
        "496605715_1282652190533570_2225690601082583924_n.jpg",
        "503148387_1300677222064400_189727541077995282_n.jpg",
        "503399354_1300677182064404_802357755054674560_n.jpg",
        "506779526_1317483730383749_5998358216843257736_n.jpg",
        "5O9A4506.jpg",
        "5O9A4507.jpg",
        "5O9A4510.jpg",
        "5O9A4511.jpg",
        "5O9A4515.jpg",
        "5O9A4516.jpg",
        "5O9A4517.jpg",
        "5O9A4518.jpg",
        "5O9A4523.jpg",
        "5O9A4524.jpg",
        "5O9A4525.jpg",
        "5O9A4531.jpg",
        "5O9A4532.jpg",
        "5O9A4533.jpg",
        "5O9A4534.jpg",
        "5O9A4535.jpg",
        "5O9A4542.jpg",
        "5O9A4543.jpg",
        "5O9A4546.jpg",
        "5O9A4548.jpg",
        "5O9A4549.jpg",
        "5O9A4550.jpg",
        "5O9A4554.jpg",
        "652408295_1576043944527725_4496483083091525859_n.jpg",
        "652440892_1576043877861065_8683708475253547175_n.jpg",
        "775233446_1730716329060485_5060729819228634010_n.jpg",
        "775260516_1730716425727142_3219269516262642663_n.jpg",
        "87819981_2885112234899514_1761489078773088256_n.jpg",
        "87847463_2885107934899944_7637516334162509824_n.jpg",
        "87948840_2885106951566709_8349079835426947072_n.jpg",
        "88189303_2885106298233441_2428969563992358912_n.jpg",
        "IMG_5153.jpg"
      ]
    }
  ],
  "basketball": [
    {
      "folder": "assets/Sports/Basket ball",
      "files": [
        "513992616_1325576729574449_7368803186294800989_n.jpg",
        "5O9A4207.jpg",
        "5O9A4208.jpg",
        "5O9A4211.jpg",
        "5O9A4214.jpg",
        "5O9A4216.jpg",
        "5O9A4217.jpg",
        "5O9A4218.jpg",
        "5O9A4219.jpg",
        "5O9A4221.jpg",
        "5O9A4222.jpg",
        "5O9A4223.jpg",
        "5O9A4226.jpg",
        "5O9A4228.jpg",
        "5O9A4230.jpg",
        "5O9A4231.jpg",
        "5O9A4232.jpg",
        "5O9A4234.jpg",
        "5O9A4237.jpg",
        "5O9A4241.jpg",
        "5O9A4310.jpg",
        "5O9A4311.jpg",
        "5O9A4315.jpg",
        "5O9A4316.jpg",
        "5O9A4318.jpg",
        "5O9A4320.jpg",
        "5O9A4322.jpg",
        "5O9A4323.jpg",
        "5O9A4326.jpg",
        "5O9A4330.jpg",
        "5O9A4332.jpg",
        "5O9A4334.jpg",
        "5O9A4335.jpg",
        "5O9A4337.jpg",
        "5O9A4338.jpg",
        "5O9A4339.jpg",
        "5O9A4343.jpg",
        "5O9A4363.jpg",
        "5O9A4365.jpg",
        "asifiwe 3.jpg",
        "asifiwe2.jpg",
        "IMG_5129.jpg",
        "IMG_5174.jpg",
        "IMG_5175.jpg",
        "IMG_5177.jpg",
        "IMG_5178.jpg",
        "IMG_5181.jpg",
        "IMG_5211.jpg",
        "IMG_5214.jpg"
      ]
    }
  ],
  "table-tennis": [
    {
      "folder": "assets/Sports/Table tennis",
      "files": [
        "5O9A4401.jpg",
        "5O9A4402.jpg",
        "5O9A4405.jpg",
        "5O9A4408.jpg",
        "5O9A4411.jpg",
        "5O9A4412.jpg",
        "5O9A4414.jpg",
        "5O9A4415.jpg",
        "5O9A4417.jpg",
        "5O9A4419.jpg",
        "5O9A4421.jpg",
        "5O9A4423.jpg",
        "5O9A4424.jpg",
        "5O9A4425.jpg",
        "5O9A4426.jpg",
        "5O9A4427.jpg",
        "5O9A4428.jpg",
        "5O9A4429.jpg",
        "5O9A4434.jpg",
        "5O9A4435.jpg",
        "5O9A4436.jpg",
        "5O9A4438.jpg",
        "5O9A4439.jpg",
        "5O9A4440.jpg",
        "5O9A4441.jpg",
        "5O9A4445.jpg",
        "asifiwe4.jpg",
        "IMG_5137.jpg",
        "IMG_5143.jpg",
        "IMG_5145.jpg",
        "IMG_5146.jpg",
        "IMG_5147.jpg",
        "IMG_5148.jpg"
      ]
    }
  ],
  "volleyball": [
    {
      "folder": "assets/Sports/Volley ball",
      "files": [
        "3S1A2114.jpg",
        "3S1A2119.jpg",
        "3S1A2122.jpg",
        "3S1A2130.jpg",
        "494317547_1272798621518927_3907597214623980777_n.jpg",
        "495227653_1272798581518931_7500191187636413469_n.jpg",
        "536353680_1376336247831830_6497639766016472247_n.jpg",
        "536764057_1376336204498501_7157831642057440700_n.jpg",
        "5O9A4272.jpg",
        "5O9A4274.jpg",
        "5O9A4276.jpg",
        "5O9A4279.jpg",
        "5O9A4280.jpg",
        "5O9A4281.jpg",
        "5O9A4282.jpg",
        "5O9A4283.jpg",
        "5O9A4284.jpg",
        "5O9A4285.jpg",
        "5O9A4286.jpg",
        "5O9A4288.jpg",
        "5O9A4289.jpg",
        "5O9A4290.jpg",
        "5O9A4299.jpg",
        "5O9A4300.jpg",
        "5O9A4303.jpg",
        "5O9A4304.jpg",
        "5O9A4306.jpg",
        "5O9A4389.jpg",
        "5O9A4390.jpg",
        "777260682_1732313798900738_6952407129398345180_n.jpg",
        "778454519_1732313818900736_2334802509593246390_n.jpg",
        "conv5.jpeg",
        "conv6.jpeg",
        "conv7.jpeg",
        "conv8.jpeg"
      ]
    },
    {
      "folder": "assets/Sports/v.tour",
      "files": [
        "WhatsApp Image 2026-11-26 at 11.22.30 (1).jpeg",
        "WhatsApp Image 2026-11-26 at 11.22.30.jpeg",
        "WhatsApp Image 2026-11-26 at 11.22.31 (1).jpeg",
        "WhatsApp Image 2026-11-26 at 11.22.31 (2).jpeg",
        "WhatsApp Image 2026-11-26 at 11.22.31 (3).jpeg",
        "WhatsApp Image 2026-11-26 at 11.22.31 (4).jpeg",
        "WhatsApp Image 2026-11-26 at 11.22.31.jpeg",
        "WhatsApp Image 2026-11-26 at 11.22.32 (1).jpeg",
        "WhatsApp Image 2026-11-26 at 11.22.32 (2).jpeg",
        "WhatsApp Image 2026-11-26 at 11.22.32 (3).jpeg",
        "WhatsApp Image 2026-11-26 at 11.22.32 (4).jpeg",
        "WhatsApp Image 2026-11-26 at 11.22.32.jpeg"
      ]
    }
  ],
  "netball": [
    {
      "folder": "assets/Sports/netball",
      "files": [
        "489628620_1252092540256202_8153494974229504246_n.jpg",
        "490107305_1252094603589329_2645290357804714001_n.jpg",
        "5O9A4346.jpg",
        "5O9A4347.jpg",
        "5O9A4350.jpg",
        "5O9A4359.jpg",
        "5O9A4360.jpg",
        "780157344_1733956412069810_2424645542651383050_n.jpg",
        "780748700_1733956538736464_5105794715560494679_n.jpg",
        "783289594_1733956535403131_8244320206013512485_n.jpg"
      ]
    }
  ],
  "swimming": [
    {
      "folder": "assets/Sports/Swimming",
      "files": [
        "502970950_1300219892110133_3881832675697804402_n.jpg",
        "5O9A4366.jpg",
        "5O9A4367.jpg",
        "5O9A4368.jpg",
        "5O9A4369.jpg",
        "5O9A4371.jpg",
        "5O9A4372.jpg",
        "5O9A4373.jpg",
        "5O9A4374.jpg",
        "5O9A4375.jpg",
        "5O9A4376.jpg",
        "5O9A4377.jpg",
        "5O9A4378.jpg",
        "5O9A4379.jpg",
        "5O9A4380.jpg",
        "5O9A4381.jpg",
        "5O9A4382.jpg",
        "5O9A4383.jpg",
        "5O9A4384.jpg",
        "5O9A4385.jpg",
        "5O9A4386.jpg",
        "844461378_1791551962976921_173185696848812731_n.jpg",
        "848154205_1791551752976942_3505604311986066425_n.jpg",
        "IMG_5131.jpg",
        "IMG_5133.jpg",
        "IMG_5134.jpg"
      ]
    }
  ],
  "chess": [
    {
      "folder": "assets/Sports/chees",
      "files": [
        "505297410_1307413431390779_6524690003400248904_n.jpg",
        "5O9A4260.jpg",
        "5O9A4261.jpg",
        "5O9A4262.jpg",
        "5O9A4263.jpg",
        "5O9A4264.jpg",
        "5O9A4265.jpg",
        "721383182_1660169146115204_6655361301438912145_n.jpg",
        "721818636_1660169099448542_1711599144037591508_n.jpg"
      ]
    }
  ],
  "easc-convention": [
    {
      "folder": "assets/Sports/easc",
      "files": [
        "486717750_1237586918373431_3391013576949197333_n.jpg",
        "487297238_1237586771706779_4286053663159711767_n.jpg",
        "487315683_1237587721706684_406776719704654502_n.jpg",
        "487355519_1237586721706784_318786452365269506_n.jpg",
        "487420133_1237586768373446_8196866425077547076_n.jpg",
        "487449064_1237586711706785_4690947788664950678_n.jpg",
        "487469545_1237586761706780_1381509188748480271_n.jpg",
        "490018485_1252092443589545_7526963465986737477_n.jpg",
        "490019455_1252092436922879_1821780762801686159_n.jpg",
        "490503970_9926989647378369_6053084801012686775_n.jpg",
        "490774101_9927730337304300_3823196829094036233_n.jpg",
        "490822430_9927730047304329_1091088426312505772_n.jpg",
        "490823827_9927730177304316_3632935138751561748_n.jpg",
        "490936608_9927730093970991_2421079466247825098_n.jpg",
        "491167938_9927730430637624_845146330617127417_n.jpg",
        "491214232_9926989554045045_6609889592545857605_n.jpg",
        "491352748_9927730043970996_378296414736038121_n.jpg",
        "491424675_9927730447304289_7991533934763018419_n.jpg",
        "491525274_9927730280637639_4448773209501233238_n.jpg",
        "491925354_9927730220637645_1721553812882693854_n.jpg",
        "491927838_9927730030637664_8595043315852791624_n.jpg",
        "492049750_9927730173970983_5046721109300332726_n.jpg",
        "492255678_9926989304045070_6224772955964476043_n.jpg",
        "492303422_1264710672327722_3160515698894387674_n.jpg",
        "492513305_1264710385661084_1112960404586131053_n.jpg",
        "493338782_1272798751518914_7764498947749576681_n.jpg",
        "494317547_1272798621518927_3907597214623980777_n.jpg",
        "494453397_1272798831518906_11574279715716889_n.jpg",
        "495227653_1272798581518931_7500191187636413469_n.jpg",
        "536353680_1376336247831830_6497639766016472247_n.jpg",
        "536764057_1376336204498501_7157831642057440700_n.jpg",
        "59969917_2287000868043990_6793607521660567552_n.jpg",
        "59975716_2287538427990234_8595968101927878656_n.jpg",
        "60013321_2287000074710736_5334510206682398720_n.jpg",
        "60153570_2287001901377220_4664194334378164224_n.jpg",
        "60261350_2287001958043881_8377261366418866176_n.jpg",
        "60279401_2287004398043637_5879762253439303680_n.jpg",
        "60294117_2287005114710232_8987109455019638784_n.jpg",
        "73088347_2578104345600306_6045969696723828736_n.jpg",
        "775233446_1730716329060485_5060729819228634010_n.jpg",
        "775260516_1730716425727142_3219269516262642663_n.jpg",
        "777260682_1732313798900738_6952407129398345180_n.jpg",
        "778454519_1732313818900736_2334802509593246390_n.jpg",
        "780157344_1733956412069810_2424645542651383050_n.jpg",
        "780748700_1733956538736464_5105794715560494679_n.jpg",
        "780817376_1733992192066232_1385775639556795788_n.jpg",
        "783289594_1733956535403131_8244320206013512485_n.jpg",
        "783617136_1733992248732893_3494654610378591581_n.jpg",
        "784197750_1733992172066234_4563134911441968744_n.jpg",
        "conv1.jpeg",
        "conv2.jpeg",
        "conv5.jpeg",
        "conv6.jpeg",
        "conv7.jpeg",
        "conv8.jpeg",
        "conv9.jpeg",
        "trophy.jpeg",
        "WhatsApp Image 2025-12-13 at 2.48.08 AM (1).jpeg"
      ]
    }
  ],
  "school-events": [
    {
      "folder": "assets/Sports/events",
      "files": [
        "489628620_1252092540256202_8153494974229504246_n.jpg",
        "490018485_1252092443589545_7526963465986737477_n.jpg",
        "490019455_1252092436922879_1821780762801686159_n.jpg",
        "490065713_1252092530256203_86090752768904645_n.jpg",
        "490097275_1252207216911401_9094779480483066843_n.jpg",
        "490107305_1252094603589329_2645290357804714001_n.jpg",
        "490118893_1252092523589537_9139995173758925077_n.jpg",
        "490293115_1252094660255990_1154959946115896934_n.jpg",
        "490293297_1252092270256229_9010524893976792922_n.jpg",
        "490503970_9926989647378369_6053084801012686775_n.jpg",
        "490524406_1253023823496407_6855857403848040937_n.jpg",
        "490774101_9927730337304300_3823196829094036233_n.jpg",
        "490822430_9927730047304329_1091088426312505772_n.jpg",
        "490823827_9927730177304316_3632935138751561748_n.jpg",
        "490936608_9927730093970991_2421079466247825098_n.jpg",
        "491167938_9927730430637624_845146330617127417_n.jpg",
        "491424675_9927730447304289_7991533934763018419_n.jpg",
        "491927838_9927730030637664_8595043315852791624_n.jpg",
        "492303422_1264710672327722_3160515698894387674_n.jpg",
        "496309019_1282652477200208_7786828444508158152_n.jpg",
        "496501964_1282652087200247_6070212056900989054_n.jpg",
        "496605715_1282652190533570_2225690601082583924_n.jpg",
        "496860832_1282652203866902_361113567134691034_n.jpg",
        "496939780_1282652487200207_1696317276201952250_n.jpg",
        "503148387_1300677222064400_189727541077995282_n.jpg",
        "503385496_1300677148731074_4982765501334583423_n.jpg",
        "503399354_1300677182064404_802357755054674560_n.jpg",
        "503606027_1300673815398074_7357538198573122872_n.jpg",
        "506779526_1317483730383749_5998358216843257736_n.jpg",
        "513992616_1325576729574449_7368803186294800989_n.jpg",
        "646013130_1561137266018393_9026273976788447233_n.jpg",
        "646082629_1561137212685065_524347033999281860_n.jpg",
        "651764647_1576043611194425_4568262923007935374_n.jpg",
        "652408295_1576043944527725_4496483083091525859_n.jpg",
        "652440892_1576043877861065_8683708475253547175_n.jpg",
        "720250108_1660169016115217_1550012778802599231_n.jpg",
        "747931441_1695467325918719_724156633290062912_n.jpg",
        "748306876_1696408272491291_3721343539343281423_n.jpg",
        "848224677_1791551856310265_2212385019082111624_n.jpg",
        "asifiwe 1.jpg",
        "asifiwe 3.jpg",
        "asifiwe 5.jpg",
        "asifiwe 6.jpg",
        "asifiwe2.jpg",
        "WhatsApp Image 2025-12-13 at 2.48.08 AM (1).jpeg"
      ]
    }
  ]
};

  collections.forEach(function (collection) {
    collection.videos = collection.videos || [];
    const photoSources = photoFolders[collection.id];
    if (!photoSources) return;

    collection.photos = photoSources.reduce(function (photos, source) {
      return photos.concat(source.files.map(function (file) {
        return {
          src: (source.folder + '/' + file).replace(/ /g, '%20'),
          caption: collection.name,
          alt: collection.name + ' photo from AIA Hub'
        };
      }));
    }, []);
  });

  const allPhotosCollection = collections.find(function (item) { return item.id === 'all-photos'; });
  function refreshAllPhotos() {
    if (!allPhotosCollection) return;
    const seen = new Set();
    allPhotosCollection.photos = collections.reduce(function (photos, collection) {
      if (collection.id === 'all-photos') return photos;
      collection.photos.forEach(function (photo) {
        if (!seen.has(photo.src)) { seen.add(photo.src); photos.push(photo); }
      });
      return photos;
    }, []);
  }
  refreshAllPhotos();
  const staticPhotosByCollection = new Map(collections.map(function (item) {
    return [item.id, item.photos.slice()];
  }));

  // Main page and collection view elements.
  const grid = document.getElementById('collection-grid');
  const homeView = document.getElementById('gallery-home');
  const detailView = document.getElementById('collection-view');
  const backButton = document.getElementById('back-to-gallery');
  const featuredPhoto = document.getElementById('featured-photo');
  const photoStrip = document.getElementById('photo-strip');
  const masonryGrid = document.getElementById('photo-masonry');

  let currentCollection = null;
  let currentPhotoIndex = 0;

  function escapeHTML(value) {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };

    return String(value).replace(/[&<>"']/g, function (character) {
      return entities[character];
    });
  }

  function createCollectionCard(collection, featuredId) {
    const card = document.createElement('button');
    const photoTotal = collection.photos.length;
    const isFeatured = collection.id === featuredId;
    const communityIcons = {
      'easc-convention': '<svg viewBox="0 0 48 48"><path d="M7 19 24 8l17 11M11 20v19h26V20M18 39V25h12v14M16 22h.01M24 22h.01M32 22h.01" /></svg>',

      'school-events': '<svg viewBox="0 0 48 48"><rect x="8" y="11" width="32" height="29" rx="4"/><path d="M16 7v9m16-9v9M8 21h32M16 28h.01M24 28h.01M32 28h.01M16 34h.01M24 34h.01" /></svg>'
    };
    const categoryLabel = collection.group === 'sports'
      ? 'SPORT · ' + collection.name.toUpperCase()
      : collection.id === 'easc-convention'
        ? 'EASC CONVENTION'
        : collection.id === 'all-photos'
          ? 'ALL GALLERY PHOTOS'
          : 'SCHOOL EVENTS';
    const illustration = collection.thumbnail
      ? '<img class="collection-photo-thumb" src="' + escapeHTML(collection.thumbnail) + '" alt="" aria-hidden="true">'
      : collection.poster
        ? '<img class="poster-illustration" src="' + escapeHTML(collection.poster) + '" alt="" aria-hidden="true">'
        : '<span class="community-mark" aria-hidden="true">' + (communityIcons[collection.id] || '') + '</span>';
    const mediaTotal = photoTotal + collection.videos.length;
    const photoLabel = mediaTotal
      ? 'Browse media'
      : collection.thumbnail ? 'Photo preview' : 'Ready for photos';

    card.type = 'button';
    card.className = `collection-card${isFeatured ? ' featured' : ''}`;
    if (collection.thumbnail) card.classList.add('has-photo-thumbnail');
    card.dataset.collection = collection.id;
    card.style.setProperty('--card-accent', collection.accent);
    card.setAttribute('aria-label', `Open ${collection.name} collection`);

    card.innerHTML = `
      <span class="card-top">
        <span class="card-kind">${escapeHTML(categoryLabel)}</span>
        <span class="card-count">${photoLabel}</span>
      </span>
      ${illustration}
      <span class="card-bottom">
        <span>
          <strong>${escapeHTML(collection.name)}</strong>
          <small>${escapeHTML(collection.label)}</small>
        </span>
        <span class="card-arrow" aria-hidden="true">↗</span>
      </span>
    `;

    card.addEventListener('click', function () {
      openCollection(collection.id);
    });

    return card;
  }

  function createCollectionGroup(title, groupId, items, featuredId) {
    const section = document.createElement('section');
    const heading = document.createElement('h3');
    const cards = document.createElement('div');

    section.className = 'collection-group';
    section.dataset.group = groupId;
    heading.textContent = title;
    cards.className = 'collection-cards';

    items.forEach(function (collection) {
      cards.appendChild(createCollectionCard(collection, featuredId));
    });

    section.append(heading, cards);
    return section;
  }

  function renderLanding() {
    if (!grid) return;

    const sports = collections.filter(function (collection) {
      return collection.group === 'sports';
    });
    const community = collections.filter(function (collection) {
      return collection.group === 'community';
    });

    grid.replaceChildren(
      createCollectionGroup('Sports', 'sports', sports, 'football'),
      createCollectionGroup('Community and school', 'community', community, '')
    );
  }

  function updatePhotoCount() {
    const count = document.getElementById('photo-count');
    if (!count || !currentCollection) return;

    if (!currentCollection.photos.length) {
      count.textContent = 'PHOTOS COMING SOON';
      return;
    }

    const current = String(currentPhotoIndex + 1).padStart(2, '0');
    const total = String(currentCollection.photos.length).padStart(2, '0');
    count.textContent = `${current} / ${total}`;
  }

  function selectPhoto(index) {
    if (!currentCollection || !currentCollection.photos.length) return;

    const total = currentCollection.photos.length;
    currentPhotoIndex = (index + total) % total;
    const photo = currentCollection.photos[currentPhotoIndex];
    const altText = photo.alt || photo.caption || `${currentCollection.name} photo`;
    const caption = photo.caption || currentCollection.name;
    const date = photo.date || '';

    featuredPhoto.classList.add('has-image');
    featuredPhoto.setAttribute('role', 'button');
    featuredPhoto.setAttribute('tabindex', '0');
    featuredPhoto.setAttribute('aria-label', 'Open photo on its own page: ' + caption);
    featuredPhoto.innerHTML = `
      <img src="${escapeHTML(photo.src)}" alt="${escapeHTML(altText)}">
      <figcaption class="photo-overlay">
        <span>
          <strong>${escapeHTML(caption)}</strong>
          ${date ? `<small>${escapeHTML(date)}</small>` : ''}
        </span>
      </figcaption>
    `;

    photoStrip.querySelectorAll('.photo-thumb').forEach(function (button, buttonIndex) {
      const isSelected = buttonIndex === currentPhotoIndex;
      button.classList.toggle('is-selected', isSelected);
      button.setAttribute('aria-pressed', String(isSelected));
    });

    document.getElementById('photo-caption').textContent = caption;
    updatePhotoCount();
  }

  function openPhotoViewer(index) {
    if (!currentCollection || !currentCollection.photos.length) return;
    const photoIndex = (index + currentCollection.photos.length) % currentCollection.photos.length;
    const viewerState = {
      collectionId: currentCollection.id,
      collectionName: currentCollection.name,
      accent: currentCollection.accent,
      photoIndex: photoIndex,
      photos: currentCollection.photos.map(function (photo) {
        return {
          src: photo.src,
          caption: photo.caption || currentCollection.name,
          alt: photo.alt || photo.caption || currentCollection.name + ' photo',
          date: photo.date || ''
        };
      })
    };
    try {
      sessionStorage.setItem('aia-gallery-photo-viewer', JSON.stringify(viewerState));
    } catch (_) {
      // The selected image is also passed in the URL so the page can still open
      // when browser storage is unavailable.
    }
    const params = new URLSearchParams();
    params.set('collection', currentCollection.id);
    params.set('photo', String(photoIndex));
    params.set('src', currentCollection.photos[photoIndex].src);
    params.set('caption', currentCollection.photos[photoIndex].caption || currentCollection.name);
    params.set('alt', currentCollection.photos[photoIndex].alt || currentCollection.name + ' photo');
    params.set('name', currentCollection.name);
    window.location.href = 'photo.html?' + params.toString();
  }

  function loadPublishedGalleryMedia(auth) {
    const client = auth && auth.client || window.AIA_AUTH && window.AIA_AUTH.client;
    if (!client || typeof client.from !== 'function') return;
    client.from('gallery_media')
      .select('title,caption,collection_id,media_type,public_url,created_at')
      .order('created_at', { ascending: false })
      .limit(500)
      .then(function (result) {
        if (result.error || !Array.isArray(result.data)) return;
        collections.forEach(function (collection) {
          collection.photos = (staticPhotosByCollection.get(collection.id) || []).slice();
          collection.videos = (collection.videos || []).filter(function (video) { return !video.publishedMediaId; });
        });
        result.data.filter(function (item) { return item.collection_id !== 'alumni'; }).forEach(function (item) {
          const collection = collections.find(function (entry) { return entry.id === item.collection_id; });
          if (!collection || collection.id === 'all-photos') return;
          const date = item.created_at ? new Date(item.created_at).toLocaleDateString() : '';
          if (item.media_type === 'video') {
            collection.videos.push({
              src: item.public_url,
              caption: item.title || collection.name + ' video',
              date: date,
              publishedMediaId: item.public_url
            });
          } else {
            collection.photos.push({
              src: item.public_url,
              caption: item.title || collection.name,
              alt: item.caption || item.title || collection.name + ' photo',
              date: date,
              publishedMediaId: item.public_url
            });
          }
        });
        refreshAllPhotos();
        renderLanding();
        if (currentCollection) {
          const selectedSrc = currentCollection.photos[currentPhotoIndex] && currentCollection.photos[currentPhotoIndex].src;
          currentCollection = collections.find(function (item) { return item.id === currentCollection.id; });
          renderPhotos(currentCollection);
          const restoredIndex = currentCollection.photos.findIndex(function (photo) { return photo.src === selectedSrc; });
          selectPhoto(restoredIndex >= 0 ? restoredIndex : 0);
        }
      })
      .catch(function () {});
  }

  document.addEventListener('aia:auth-ready', function (event) { loadPublishedGalleryMedia(event.detail); });
  if (window.AIA_AUTH) loadPublishedGalleryMedia(window.AIA_AUTH);
  function renderPhotoPlaceholders(collection) {
    featuredPhoto.removeAttribute('role');
    featuredPhoto.removeAttribute('tabindex');
    featuredPhoto.removeAttribute('aria-label');
    const placeholderArt = collection.poster
      ? `<img src="${escapeHTML(collection.poster)}" alt="">`
      : `<span class="placeholder-mark" aria-hidden="true">${escapeHTML(collection.name.slice(0, 1))}</span>`;

    featuredPhoto.innerHTML = `
      <div class="photo-placeholder">
        ${placeholderArt}
        <strong>Photos will go here</strong>
        <p>
          This collection is ready. Add image filenames to <code>photoFolders</code>
          or add video files to its <code>videos</code> list in <code>gallery.js</code>.
        </p>
      </div>
    `;

    for (let index = 0; index < 5; index += 1) {
      const placeholder = document.createElement('div');
      placeholder.className = 'photo-thumb empty';
      placeholder.setAttribute('aria-hidden', 'true');
      placeholder.textContent = '＋';
      photoStrip.appendChild(placeholder);
    }

    document.getElementById('photo-caption').textContent = 'Ready for your photos';
    document.getElementById('previous-photo').disabled = true;
    document.getElementById('next-photo').disabled = true;
    updatePhotoCount();
  }

  function renderPhotoThumbs(collection) {
    collection.photos.forEach(function (photo, index) {
      const button = document.createElement('button');
      const caption = photo.caption || collection.name;

      button.type = 'button';
      button.className = 'photo-thumb';
      button.setAttribute('aria-label', `Show photo ${index + 1}: ${caption}`);
      button.setAttribute('aria-pressed', 'false');
      button.innerHTML = `<img src="${escapeHTML(photo.src)}" alt="">`;
      button.addEventListener('click', function () {
        openPhotoViewer(index);
      });

      photoStrip.appendChild(button);
    });

    document.getElementById('previous-photo').disabled = false;
    document.getElementById('next-photo').disabled = false;
    selectPhoto(0);
  }

  function renderMasonryPhotos(collection) {
    if (!masonryGrid) return;

    masonryGrid.replaceChildren();

    if (collection.photos.length === 0 && collection.videos.length === 0) {
      const placeholderSets = {
        football: ['Match day memories', 'Practice and preparation', 'Team celebrations', 'From the sidelines', 'Faces of the season', 'After the final whistle'],
        basketball: ['Tip-off moments', 'Court-side practice', 'Team celebrations', 'Game-winning plays', 'Inside the sports hall', 'After the final buzzer'],
        'table-tennis': ['Fast rallies', 'Focused practice', 'Tournament moments', 'The winning point', 'Around the table', 'Team celebrations'],
        volleyball: ['Above the net', 'Serve practice', 'Team huddles', 'Match point', 'Court-side moments', 'After the final set'],
        netball: ['Centre pass', 'Shooting practice', 'Match day teamwork', 'Fast footwork', 'Court-side moments', 'Team celebrations'],
        swimming: ['Race day', 'Poolside preparation', 'Starting blocks', 'The final lap', 'Team support', 'Meet celebrations'],
        chess: ['Tournament day', 'A clever move', 'Quiet concentration', 'The final round', 'Team analysis', 'Victory moments'],
        'easc-convention': ['Opening moments', 'Convention sessions', 'School highlights', 'New connections', 'On stage', 'Convention memories'],
        'school-events': ['School celebrations', 'On stage', 'House moments', 'A day to remember', 'Around campus', 'Community highlights']
      };
      const placeholders = placeholderSets[collection.id] || [
        'Collection highlights',
        'Behind the scenes',
        'School moments',
        'People and places',
        'A day to remember',
        'Season memories'
      ];

      placeholders.forEach(function (caption, index) {
        const card = document.createElement('article');
        const artwork = collection.poster
          ? '<img src="' + escapeHTML(collection.poster) + '" alt="" loading="lazy">'
          : '<span class="masonry-placeholder-mark" aria-hidden="true">' + escapeHTML(collection.name.slice(0, 1)) + '</span>';

        card.className = 'masonry-card masonry-placeholder slot-' + ((index % 4) + 1);
        card.innerHTML =
          '<span class="masonry-art">' +
            artwork +
            '<span class="masonry-slot-tag">PHOTO SLOT</span>' +
          '</span>' +
          '<span class="masonry-caption">' +
            '<strong>' + escapeHTML(caption) + '</strong>' +
            '<small>Your photos will be added here</small>' +
          '</span>';
        masonryGrid.appendChild(card);
      });

      return;
    }

    collection.photos.forEach(function (photo, index) {
      const button = document.createElement('button');
      const caption = photo.caption || collection.name;
      const altText = photo.alt || caption;

      button.type = 'button';
      button.className = 'masonry-card masonry-photo-card photo-' + ((index % 4) + 1);
      button.setAttribute('aria-label', 'View full photo: ' + caption);
      button.innerHTML =
        '<span class="masonry-art">' +
          '<img src="' + escapeHTML(photo.src) + '" alt="' + escapeHTML(altText) + '" loading="lazy" decoding="async">' +
          '<span class="masonry-open-label">View photo ↗</span>' +
        '</span>';

      button.addEventListener('click', function () {
        openPhotoViewer(index);
      });

      masonryGrid.appendChild(button);
    });

    collection.videos.forEach(function (video, index) {
      const card = document.createElement('article');
      const caption = video.caption || collection.name + ' video';
      const videoElement = document.createElement('video');

      card.className = 'masonry-card masonry-video-card';
      videoElement.controls = true;
      videoElement.playsInline = true;
      videoElement.preload = 'metadata';
      videoElement.src = video.src;
      if (video.poster) videoElement.poster = video.poster;
      videoElement.setAttribute('aria-label', caption);
      card.innerHTML = '<span class="masonry-art"></span>';
      card.querySelector('.masonry-art').appendChild(videoElement);
      card.insertAdjacentHTML('beforeend',
        '<span class="masonry-caption">' +
          '<strong>' + escapeHTML(caption) + '</strong>' +
          '<small>' + escapeHTML(video.date || collection.name + ' · video') + '</small>' +
        '</span>'
      );
      masonryGrid.appendChild(card);
    });
  }
  function renderPhotos(collection) {
    photoStrip.replaceChildren();
    featuredPhoto.classList.remove('has-image');
    featuredPhoto.style.setProperty('--collection-accent', collection.accent);
    photoStrip.style.setProperty('--collection-accent', collection.accent);
    renderMasonryPhotos(collection);

    if (collection.photos.length === 0) {
      renderPhotoPlaceholders(collection);
      return;
    }

    renderPhotoThumbs(collection);
  }

  function openCollection(id) {
    if (id === 'events') id = 'school-events';
    const collection = collections.find(function (item) {
      return item.id === id;
    });

    if (!collection) return;

    currentCollection = collection;
    currentPhotoIndex = 0;
    homeView.hidden = true;
    detailView.hidden = false;
    detailView.style.setProperty('--collection-accent', collection.accent);

    document.getElementById('collection-name').textContent = collection.name;
    document.getElementById('collection-type').textContent = collection.type;
    document.getElementById('collection-description').textContent = collection.description;

    renderPhotos(collection);

    const collectionHash = `#collection=${encodeURIComponent(collection.id)}`;
    if (window.location.hash !== collectionHash) {
      window.history.pushState({ collection: collection.id }, '', collectionHash);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function closeCollection() {
    currentCollection = null;
    detailView.hidden = true;
    homeView.hidden = false;

    if (window.location.hash.indexOf('#collection=') === 0) {
      window.history.replaceState({}, '', window.location.pathname + window.location.search);
    }
  }

  function showCollectionFromHash() {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const id = params.get('collection');

    if (!id) {
      if (currentCollection) closeCollection();
      return;
    }

    const collection = collections.find(function (item) {
      return item.id === id;
    });

    if (collection && collection !== currentCollection) {
      openCollection(id);
    }
  }

  // Add a real sports video later by setting data-video-src on the video slot.
  const videoSlot = document.getElementById('gallery-video-slot');
  const videoSource = videoSlot?.dataset.videoSrc.trim();

  if (videoSlot && videoSource) {
    const video = document.createElement('video');
    video.className = 'gallery-video-player';
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.poster = videoSlot.dataset.videoPoster || '';

    const source = document.createElement('source');
    source.src = videoSource;
    source.type = 'video/mp4';
    video.append(source);
    video.append('Your browser does not support embedded video.');
    videoSlot.replaceChildren(video);
    videoSlot.setAttribute('aria-label', 'Sports highlights video player');
  }

  // Draw the landing page and connect the gallery controls.
  renderLanding();

  backButton.addEventListener('click', closeCollection);
  featuredPhoto.addEventListener('click', function () {
    openPhotoViewer(currentPhotoIndex);
  });
  featuredPhoto.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    openPhotoViewer(currentPhotoIndex);
  });
  document.getElementById('previous-photo').addEventListener('click', function () {
    selectPhoto(currentPhotoIndex - 1);
  });
  document.getElementById('next-photo').addEventListener('click', function () {
    selectPhoto(currentPhotoIndex + 1);
  });

  window.addEventListener('popstate', showCollectionFromHash);
  window.addEventListener('hashchange', showCollectionFromHash);

  // Open a collection directly if its link is refreshed or shared.
  const pageParams = new URLSearchParams(window.location.hash.slice(1));
  if (pageParams.has('collection')) {
    openCollection(pageParams.get('collection'));
  }
}());


