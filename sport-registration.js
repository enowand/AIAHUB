(function () {
  'use strict';

  const form = document.getElementById('sport-registration-form');
  if (!form) return;

  const sportSelect = document.getElementById('registration-sport');
  const positionSelect = document.getElementById('registration-position');
  const status = document.getElementById('registration-status');
  const submitButton = form.querySelector('[type="submit"]');
  const params = new URLSearchParams(window.location.search);
  const requestedSport = params.get('sport');
  const sports = window.AIA_SPORTS || [];
  const defaultSubmitText = submitButton.textContent;
  let sendingRequest = false;
  const completedRequests = new Map();

  function requestKey(userId, sportId) {
    return String(userId || "") + "|" + String(sportId || "");
  }

  function syncSubmitButton() {
    const user = (window.AIA_AUTH || {}).user;
    const sport = sports.find(function (item) { return item.id === sportSelect.value; });
    const state = user && sport ? completedRequests.get(requestKey(user.id, sport.id)) : null;
    submitButton.disabled = sendingRequest || Boolean(state);
    if (sendingRequest) submitButton.textContent = 'Sending request…';
    else if (state === 'approved') submitButton.textContent = 'Already registered ✓';
    else if (state) submitButton.textContent = 'Request sent ✓';
    else submitButton.textContent = defaultSubmitText;
    if (sendingRequest) submitButton.setAttribute('aria-busy', 'true');
    else submitButton.removeAttribute('aria-busy');
  }


  function setStatus(message, state) {
    status.textContent = message || '';
    if (state) status.dataset.state = state;
    else delete status.dataset.state;
  }

  function populatePositionOptions(selected) {
    const sport = sports.find(function (item) { return item.id === sportSelect.value; });
    positionSelect.replaceChildren(new Option(sport ? 'Choose a position or event' : 'Choose a sport first', ''));
    if (!sport) {
      positionSelect.disabled = true;
      return;
    }
    sport.positions.forEach(function (position) {
      positionSelect.add(new Option(position, position));
    });
    positionSelect.disabled = false;
    if (selected && sport.positions.includes(selected)) positionSelect.value = selected;
  }

  function updateSportSummary() {
    const sport = sports.find(function (item) { return item.id === sportSelect.value; });
    const summary = document.getElementById('registration-sport-summary');
    const submitTitle = document.getElementById('sport-registration-title');
    if (!sport) {
      summary.hidden = true;
      submitTitle.textContent = 'Sport registration';
      document.querySelector('.sport-registration-shell').style.removeProperty('--sport-tone');
      document.getElementById('registration-back').href = 'sports.html';
      document.title = 'Register for a sport | AIA Hub';
      return;
    }
    summary.hidden = false;
    document.getElementById('registration-sport-name').textContent = sport.name;
    const art = document.getElementById('registration-sport-art');
    art.src = sport.art;
    art.alt = '';
    document.querySelector('.sport-registration-shell').style.setProperty('--sport-tone', sport.tone);
    submitTitle.textContent = 'Join ' + sport.name;
    document.getElementById('registration-back').href = sport.id + '.html';
    document.title = 'Register for ' + sport.name + ' | AIA Hub';
  }

  sports.forEach(function (sport) {
    sportSelect.add(new Option(sport.name, sport.id));
  });
  if (requestedSport && sports.some(function (sport) { return sport.id === requestedSport; })) {
    sportSelect.value = requestedSport;
  }
  populatePositionOptions();
  updateSportSummary();

  sportSelect.addEventListener('change', function () {
    populatePositionOptions();
    updateSportSummary();
    setStatus('', null);
    syncSubmitButton();
  });


  function fillAccountDetails(authDetail) {
    const user = authDetail && authDetail.user || window.AIA_AUTH && window.AIA_AUTH.user;
    if (!user) return;
    const metadata = user.user_metadata || {};
    const profileName = metadata.full_name || metadata.name || metadata.username || '';
    if (profileName && !form.elements.full_name.value) form.elements.full_name.value = profileName;
    if (user.email) form.elements.email.value = user.email;
  }
  fillAccountDetails();
  document.addEventListener('aia:auth-ready', function (event) { fillAccountDetails(event.detail); });


  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (sendingRequest) return;

    const auth = window.AIA_AUTH || {};
    if (!auth.client || !auth.user) {
      const next = encodeURIComponent('sport-register.html' + window.location.search);
      window.location.href = 'auth.html?mode=login&next=' + next;
      return;
    }

    const sport = sports.find(function (item) { return item.id === sportSelect.value; });
    if (!sport) {
      setStatus('Choose a sport to continue.', 'error');
      return;
    }

    const key = requestKey(auth.user.id, sport.id);
    if (completedRequests.has(key)) {
      const currentState = completedRequests.get(key);
      setStatus(currentState === 'approved'
        ? 'You are already on the approved roster for ' + sport.name + '.'
        : 'Your request for ' + sport.name + ' has already been sent.', 'success');
      syncSubmitButton();
      return;
    }

    sendingRequest = true;
    syncSubmitButton();
    setStatus('Sending your request…');
    try {
      const { data: existing, error: lookupError } = await auth.client
        .from('sport_registrations')
        .select('id,status')
        .eq('user_id', auth.user.id)
        .eq('sport_id', sport.id)
        .in('status', ['pending', 'approved'])
        .limit(1);
      if (lookupError) throw lookupError;
      if (existing && existing.length) {
        const current = existing[0];
        completedRequests.set(key, current.status);
        setStatus(current.status === 'approved'
          ? 'You are already on the approved roster for ' + sport.name + '.'
          : 'You have already sent a request for ' + sport.name + '. It is waiting for coach review.', 'success');
        return;
      }

      const fullName = String(form.elements.full_name.value || '').trim();
      const email = auth.user.email || '';
      const playerNumber = String(form.elements.player_number.value || '').trim();
      const playerPosition = String(form.elements.player_position.value || '').trim();
      const { error: insertError } = await auth.client.from('sport_registrations').insert({
        user_id: auth.user.id,
        sport_id: sport.id,
        sport_name: sport.name,
        full_name: fullName,
        email: email,
        player_number: playerNumber,
        player_position: playerPosition,
        status: 'pending'
      });

      if (insertError && insertError.code === '23505') {
        const { data: duplicate, error: duplicateLookupError } = await auth.client
          .from('sport_registrations')
          .select('id,status')
          .eq('user_id', auth.user.id)
          .eq('sport_id', sport.id)
          .in('status', ['pending', 'approved'])
          .limit(1);
        if (!duplicateLookupError && duplicate && duplicate.length) {
          const current = duplicate[0];
          completedRequests.set(key, current.status);
          setStatus(current.status === 'approved'
            ? 'You are already on the approved roster for ' + sport.name + '.'
            : 'Your request for ' + sport.name + ' has already been sent.', 'success');
          return;
        }
      }
      if (insertError) throw insertError;

      completedRequests.set(key, 'pending');
      setStatus('Request sent. The ' + sport.name + ' coach can review it from the coach dashboard.', 'success');
    } catch (error) {
      setStatus(error && error.message || 'We could not send the request. Please try again.', 'error');
    } finally {
      sendingRequest = false;
      syncSubmitButton();
    }
  });
}());

