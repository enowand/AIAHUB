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
      thumbnail: 'assets/gallery-thumbnails/basketball.jpg',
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
      thumbnail: 'assets/gallery-thumbnails/table-tennis.jpg',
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
      thumbnail: 'assets/gallery-thumbnails/volleyball.jpg',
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

  const photoFolders = window.AIA_GALLERY_PHOTO_FOLDERS || {};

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
        <span class="card-count">${photoLabel}</span>
      </span>
      ${illustration}
    `;

    card.querySelector('.card-top').insertAdjacentHTML('afterbegin',
      '<span class="card-kind">' + escapeHTML(categoryLabel) + '</span>');
    card.insertAdjacentHTML('beforeend',
      '<span class="card-bottom"><span><strong>' + escapeHTML(collection.name) +
      '</strong><small>' + escapeHTML(collection.label) +
      '</small></span><span class="card-arrow" aria-hidden="true">↗</span></span>');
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
    `;

    featuredPhoto.insertAdjacentHTML('beforeend',
      '<figcaption class="photo-overlay"><span><strong>' + escapeHTML(caption) +
      '</strong>' + (date ? '<small>' + escapeHTML(date) + '</small>' : '') +
      '</span></figcaption>');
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
    Promise.all([
      client.from('gallery_media')
        .select('title,caption,collection_id,media_type,public_url,created_at')
        .order('created_at', { ascending: false }).limit(500),
      client.from('gallery_hidden_photos').select('collection_id,source')
    ])
      .then(function (results) {
        const result = results[0];
        const hidden = new Set((results[1].data || []).map(function (item) {
          return item.collection_id + '\n' + item.source;
        }));
        collections.forEach(function (collection) {
          collection.photos = (staticPhotosByCollection.get(collection.id) || []).filter(function (photo) {
            return !hidden.has(collection.id + '\n' + photo.src);
          });
          collection.videos = (collection.videos || []).filter(function (video) { return !video.publishedMediaId; });
        });
        (result.data || []).filter(function (item) { return item.collection_id !== 'alumni'; }).forEach(function (item) {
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
        football: ['Match day memories','Practice and preparation','Team celebrations','From the sidelines','Faces of the season','After the final whistle'],
        basketball: ['Tip-off moments','Court-side practice','Team celebrations','Game-winning plays','Inside the sports hall','After the final buzzer'],
        'table-tennis': ['Fast rallies','Focused practice','Tournament moments','The winning point','Around the table','Team celebrations'],
        volleyball: ['Above the net','Serve practice','Team huddles','Match point','Court-side moments','After the final set'],
        netball: ['Centre pass','Shooting practice','Match day teamwork','Fast footwork','Court-side moments','Team celebrations'],
        swimming: ['Race day','Poolside preparation','Starting blocks','The final lap','Team support','Meet celebrations'],
        chess: ['Tournament day','A clever move','Quiet concentration','The final round','Team analysis','Victory moments'],
        'easc-convention': ['Opening moments','Convention sessions','School highlights','New connections','On stage','Convention memories'],
        'school-events': ['School celebrations','On stage','House moments','A day to remember','Around campus','Community highlights']
      };
      const placeholders = placeholderSets[collection.id] || ['Collection highlights','Behind the scenes','School moments','People and places','A day to remember','Season memories'];
      placeholders.forEach(function (caption, index) {
        const card = document.createElement('article');
        const artwork = collection.poster
          ? '<img src="' + escapeHTML(collection.poster) + '" alt="" loading="lazy">'
          : '<span class="masonry-placeholder-mark" aria-hidden="true">' + escapeHTML(collection.name.slice(0, 1)) + '</span>';
        card.className = 'masonry-card masonry-placeholder slot-' + ((index % 4) + 1);
        card.innerHTML = '<span class="masonry-art">' + artwork +
          '<span class="masonry-slot-tag">PHOTO SLOT</span></span>' +
          '<span class="masonry-caption"><strong>' + escapeHTML(caption) +
          '</strong><small>Your photos will be added here</small></span>';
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
        '<span class="masonry-caption"><strong>' + escapeHTML(caption) +
        '</strong><small>' + escapeHTML(video.date || collection.name + ' · video') +
        '</small></span>');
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


