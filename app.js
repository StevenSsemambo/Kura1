// ============================================================
// KURA — Main Application
// Sematech Developers
// ============================================================

(function () {
  'use strict';

  const DB = window.KuraDB;
  let currentScreen = 'feed';
  let likedPosts = new Set();
  let supportedWall = new Set();
  let activeFilters = { feed: 'all', ask: 'all', market: 'all', opps: 'all' };
  let timetable = JSON.parse(localStorage.getItem('kura_timetable') || '[]');
  let grades = JSON.parse(localStorage.getItem('kura_grades') || '[]');
  let budget = JSON.parse(localStorage.getItem('kura_budget') || '{"income":800000,"expenses":[]}');
  let isLoggedIn = JSON.parse(localStorage.getItem('kura_loggedin') || 'false');
  let onboardingStep = 0;

  /* ============================================================
     ROUTER
     ============================================================ */
  function navigate(screen, skipHistory = false) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const screenEl = document.getElementById('screen-' + screen);
    if (screenEl) {
      screenEl.classList.add('active');
      const navEl = document.querySelector(`[data-screen="${screen}"]`);
      if (navEl) navEl.classList.add('active');
    }
    currentScreen = screen;
    if (!skipHistory) {
      window.location.hash = screen;
    }
    window.scrollTo(0, 0);
    renderScreen(screen);
    updateNavBadges();
  }

  function renderScreen(screen) {
    const renders = {
      feed: renderFeed,
      explore: renderExplore,
      ask: renderAsk,
      tribes: renderTribes,
      market: renderMarket,
      opps: renderOpps,
      events: renderEvents,
      arena: renderArena,
      profile: renderProfile,
      notifs: renderNotifs,
      messages: renderMessages,
      wall: renderWall,
      deals: renderDeals,
      papers: renderPapers,
      guide: renderGuide,
      timetable: renderTimetable,
      grades: renderGrades,
      finance: renderFinance,
    };
    if (renders[screen]) renders[screen]();
  }

  /* ============================================================
     TOAST
     ============================================================ */
  function toast(message, type = 'success', duration = 3000) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<span>${type === 'success' ? '✅' : '❌'}</span> ${message}`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.animation = 'toastOut 0.3s ease forwards';
      setTimeout(() => el.remove(), 300);
    }, duration);
  }

  /* ============================================================
     NAV BADGES
     ============================================================ */
  function updateNavBadges() {
    const unread = DB.getUnreadNotifications();
    const badge = document.getElementById('notif-badge');
    if (badge) { badge.textContent = unread; badge.style.display = unread > 0 ? 'flex' : 'none'; }
  }

  /* ============================================================
     RENDER — FEED
     ============================================================ */
  function renderFeed() {
    const feed = document.getElementById('screen-feed');
    const filter = activeFilters.feed;
    let posts = [...DB.posts];
    if (filter === 'my-uni') posts = posts.filter(p => p.university === DB.currentUser.university);
    if (filter === 'cross') posts = posts.filter(p => p.university !== DB.currentUser.university);

    const content = document.getElementById('feed-posts');
    if (!content) return;
    content.innerHTML = posts.map(p => renderPostCard(p)).join('');
    attachPostActions();
  }

  function renderPostCard(post) {
    const user = DB.getUser(post.userId);
    if (!user) return '';
    const liked = likedPosts.has(post.id);
    const likeCount = liked ? post.likes + 1 : post.likes;
    return `
    <div class="post-card" data-post-id="${post.id}">
      <div class="post-header">
        <div class="avatar ${user.verified ? 'avatar-verified' : ''}" style="background:${user.avatarColor}20;color:${user.avatarColor}">
          ${user.avatar}
        </div>
        <div class="post-meta">
          <strong>${user.name}</strong>
          <span>@${user.username} · ${DB.timeAgo(post.timestamp)}</span>
          <div><span class="uni-badge">${user.university}</span></div>
        </div>
        <button class="btn btn-ghost btn-sm" style="padding:6px 10px;font-size:0.75rem">Follow</button>
      </div>
      <p class="post-content">${post.content}</p>
      ${post.tags?.length ? `<div class="post-tags">${post.tags.map(t => `<span class="tag">#${t}</span>`).join('')}</div>` : ''}
      <div class="post-actions">
        <button class="post-action like-btn ${liked ? 'liked' : ''}" data-id="${post.id}">
          ${liked ? '❤️' : '🤍'} <span>${likeCount}</span>
        </button>
        <button class="post-action comment-btn" data-id="${post.id}">
          💬 <span>${post.comments}</span>
        </button>
        <button class="post-action share-btn" data-id="${post.id}">
          🔁 <span>${post.shares}</span>
        </button>
        <button class="post-action" style="margin-left:auto">⋯</button>
      </div>
    </div>`;
  }

  function attachPostActions() {
    document.querySelectorAll('.like-btn').forEach(btn => {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        const id = this.dataset.id;
        const countEl = this.querySelector('span');
        const post = DB.posts.find(p => p.id === id);
        if (!post) return;
        if (likedPosts.has(id)) {
          likedPosts.delete(id);
          this.classList.remove('liked');
          this.querySelector('span').textContent = post.likes;
          this.innerHTML = `🤍 <span>${post.likes}</span>`;
        } else {
          likedPosts.add(id);
          this.classList.add('liked');
          this.innerHTML = `❤️ <span>${post.likes + 1}</span>`;
        }
      });
    });
    document.querySelectorAll('.share-btn').forEach(btn => {
      btn.addEventListener('click', function () {
        if (navigator.share) {
          navigator.share({ title: 'KURA Post', text: 'Check this out on KURA!', url: window.location.href });
        } else {
          toast('Link copied to clipboard!');
        }
      });
    });
    document.querySelectorAll('.comment-btn').forEach(btn => {
      btn.addEventListener('click', function () {
        openCommentModal(this.dataset.id);
      });
    });
  }

  function openCommentModal(postId) {
    const post = DB.posts.find(p => p.id === postId);
    const user = DB.getUser(post?.userId);
    if (!post || !user) return;
    const modal = document.getElementById('comment-modal');
    document.getElementById('comment-post-preview').innerHTML = `
      <div style="padding:12px;background:var(--bg-card);border-radius:var(--radius-sm);margin-bottom:12px">
        <div class="flex items-center gap-8 mb-8">
          <div class="avatar avatar-sm" style="background:${user.avatarColor}20;color:${user.avatarColor}">${user.avatar}</div>
          <strong style="font-size:0.875rem">${user.name}</strong>
        </div>
        <p style="font-size:0.875rem;color:var(--text-secondary)">${post.content.substring(0, 120)}${post.content.length > 120 ? '...' : ''}</p>
      </div>
    `;
    openModal('comment-modal');
  }

  /* ============================================================
     RENDER — EXPLORE (Discover People)
     ============================================================ */
  function renderExplore() {
    const container = document.getElementById('explore-users');
    if (!container) return;
    const others = DB.users.filter(u => u.id !== DB.currentUser.id);
    container.innerHTML = others.map(u => `
      <div class="card mb-8 cursor-pointer" style="padding:16px;display:flex;align-items:center;gap:12px" onclick="showUserProfile('${u.id}')">
        <div class="avatar avatar-lg ${u.verified ? 'avatar-verified' : ''}" style="background:${u.avatarColor}20;color:${u.avatarColor}">${u.avatar}</div>
        <div style="flex:1">
          <div class="flex items-center gap-8">
            <strong>${u.name}</strong>
            ${u.verified ? '<span style="color:var(--green);font-size:0.75rem">✓ Verified</span>' : ''}
          </div>
          <div class="text-sm text-secondary">@${u.username}</div>
          <div class="text-xs text-muted">${u.university} · ${u.course} · Year ${u.year}</div>
          <div class="points-badge mt-8">⚡ ${u.points.toLocaleString()} pts</div>
        </div>
        <button class="btn btn-outline btn-sm" onclick="event.stopPropagation();followUser('${u.id}',this)">Follow</button>
      </div>
    `).join('');
  }

  window.followUser = function (userId, btn) {
    btn.textContent = btn.textContent === 'Follow' ? 'Following' : 'Follow';
    btn.className = btn.textContent === 'Following' ? 'btn btn-ghost btn-sm' : 'btn btn-outline btn-sm';
    toast(btn.textContent === 'Following' ? 'Now following!' : 'Unfollowed');
  };

  window.showUserProfile = function (userId) {
    const user = DB.getUser(userId);
    if (!user) return;
    const view = document.getElementById('user-profile-view');
    document.getElementById('user-profile-content').innerHTML = `
      <div class="profile-cover"></div>
      <div class="profile-avatar-wrap">
        <div class="avatar avatar-lg ${user.verified ? 'avatar-verified' : ''}" style="background:${user.avatarColor}20;color:${user.avatarColor};width:72px;height:72px;font-size:1.5rem;border:3px solid var(--bg-base)">${user.avatar}</div>
      </div>
      <div class="px-16">
        <div class="flex justify-between items-center mb-8">
          <div>
            <h3>${user.name}</h3>
            <div class="text-sm text-muted">@${user.username}</div>
          </div>
          <button class="btn btn-primary btn-sm">Follow</button>
        </div>
        <p class="text-sm mb-16" style="color:var(--text-secondary)">${user.bio}</p>
        <div class="stats-row mb-16">
          <div class="stat-box"><div class="stat-value">${user.followers}</div><div class="stat-label">Followers</div></div>
          <div class="stat-box"><div class="stat-value">${user.following}</div><div class="stat-label">Following</div></div>
          <div class="stat-box"><div class="stat-value">${user.points.toLocaleString()}</div><div class="stat-label">Points</div></div>
        </div>
        <div class="card mb-16" style="padding:12px">
          <div class="text-xs text-muted mb-8">UNIVERSITY</div>
          <div style="font-weight:600">${user.university}</div>
          <div class="text-sm text-secondary">${user.course} · Year ${user.year}</div>
          <div class="text-sm text-muted">${user.location}</div>
        </div>
        <div class="section-title mb-8">Recent Posts</div>
        ${DB.getUserPosts(user.id).slice(0, 2).map(p => `
          <div class="post-card" style="border-radius:var(--radius);margin-bottom:8px">
            <p class="post-content" style="font-size:0.875rem">${p.content}</p>
            <div class="flex gap-12 mt-8">
              <span class="text-sm text-muted">❤️ ${p.likes}</span>
              <span class="text-sm text-muted">💬 ${p.comments}</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    view.classList.add('open');
  };

  /* ============================================================
     RENDER — ASK
     ============================================================ */
  function renderAsk() {
    const container = document.getElementById('ask-questions');
    if (!container) return;
    const filter = activeFilters.ask;
    let questions = [...DB.questions];
    if (filter !== 'all') questions = questions.filter(q => q.subject === filter);
    container.innerHTML = questions.map(q => renderQuestionCard(q)).join('');
  }

  function renderQuestionCard(q) {
    const user = DB.getUser(q.userId);
    return `
    <div class="question-card" onclick="showQuestion('${q.id}')">
      <div class="flex justify-between items-center mb-8">
        <span class="chip active" style="font-size:0.6875rem;padding:3px 10px">${q.subject}</span>
        ${q.solved ? '<span class="question-solved">✅ Solved</span>' : '<span class="text-xs text-muted">Open</span>'}
      </div>
      <h4 style="margin-bottom:6px;line-height:1.4">${q.title}</h4>
      <p class="text-sm" style="margin-bottom:10px;color:var(--text-secondary)">${q.body.substring(0, 100)}...</p>
      <div class="flex items-center gap-12 text-xs text-muted">
        <span>👤 ${user?.name || 'Student'}</span>
        <span>💬 ${q.answers} answers</span>
        <span>👁️ ${q.views} views</span>
        <span>⬆️ ${q.votes}</span>
        <span style="margin-left:auto">${DB.timeAgo(q.timestamp)}</span>
      </div>
    </div>`;
  }

  window.showQuestion = function (id) {
    const q = DB.questions.find(x => x.id === id);
    if (!q) return;
    const user = DB.getUser(q.userId);
    const view = document.getElementById('question-detail-view');
    document.getElementById('question-detail-content').innerHTML = `
      <div style="padding:16px">
        <div class="flex gap-8 mb-12">
          <span class="chip active">${q.subject}</span>
          ${q.solved ? '<span class="question-solved">✅ Solved</span>' : ''}
        </div>
        <h2 style="margin-bottom:12px;line-height:1.3">${q.title}</h2>
        <p style="color:var(--text-secondary);margin-bottom:16px">${q.body}</p>
        <div class="flex items-center gap-8 mb-16" style="padding-bottom:16px;border-bottom:1px solid var(--border)">
          <div class="avatar avatar-sm" style="background:${user?.avatarColor}20;color:${user?.avatarColor}">${user?.avatar}</div>
          <span class="text-sm">${user?.name} · ${user?.university}</span>
          <span class="text-sm text-muted" style="margin-left:auto">${DB.timeAgo(q.timestamp)}</span>
        </div>
        <div class="flex gap-12 mb-16">
          <button class="btn btn-outline btn-sm" onclick="toast('Upvoted! ⬆️')">⬆️ ${q.votes} votes</button>
          <button class="btn btn-ghost btn-sm">👁️ ${q.views} views</button>
        </div>
        <div class="section-title mb-12">${q.answers} Answers</div>
        ${generateSampleAnswers(q)}
        <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border)">
          <div class="section-title mb-8">Your Answer</div>
          <textarea class="input" rows="4" placeholder="Share your knowledge..."></textarea>
          <button class="btn btn-primary btn-full mt-8" onclick="submitAnswer()">Post Answer</button>
        </div>
      </div>
    `;
    view.classList.add('open');
  };

  function generateSampleAnswers(q) {
    const answers = [
      { name: 'Zawadi Mwangi', avatar: 'ZM', color: '#a855f7', text: 'Great question! Let me walk you through this step by step. The key insight here is that you need to start by identifying the core concept before applying the formula. Once you understand why the method works, not just how, everything becomes clearer.', votes: 34, accepted: q.solved },
      { name: 'Jabari Omondi', avatar: 'JO', color: '#ff6b35', text: 'I struggled with this same topic in my second year. What helped me was practicing with past papers first. Start with the simpler examples before tackling complex ones. The pattern becomes obvious once you see it repeated.', votes: 18, accepted: false }
    ];
    return answers.slice(0, Math.min(2, q.answers)).map(a => `
      <div style="padding:14px;background:var(--bg-card);border-radius:var(--radius);margin-bottom:8px;border:1px solid ${a.accepted ? 'var(--green)' : 'var(--border)'}">
        ${a.accepted ? '<div style="color:var(--green);font-size:0.75rem;font-weight:700;margin-bottom:8px">✅ ACCEPTED ANSWER</div>' : ''}
        <p style="font-size:0.9rem;color:var(--text-primary);margin-bottom:10px">${a.text}</p>
        <div class="flex items-center gap-8">
          <div class="avatar avatar-sm" style="background:${a.color}20;color:${a.color}">${a.avatar}</div>
          <span class="text-xs text-secondary">${a.name}</span>
          <button class="btn btn-ghost btn-sm" style="margin-left:auto;padding:4px 10px;font-size:0.75rem" onclick="toast('Upvoted!')">⬆️ ${a.votes}</button>
        </div>
      </div>
    `).join('');
  }

  window.submitAnswer = function () {
    const textarea = document.querySelector('#question-detail-view textarea');
    if (!textarea?.value.trim()) { toast('Please write an answer first', 'error'); return; }
    toast('Answer posted! +50 points earned 🎉');
    textarea.value = '';
    DB.currentUser.points += 50;
  };

  /* ============================================================
     RENDER — TRIBES
     ============================================================ */
  function renderTribes() {
    const container = document.getElementById('tribes-list');
    if (!container) return;
    container.innerHTML = DB.tribes.map(t => renderTribeCard(t)).join('');
  }

  function renderTribeCard(t) {
    const isMember = t.members.includes(DB.currentUser.id);
    return `
    <div class="tribe-card mb-12" onclick="showTribe('${t.id}')">
      <div class="flex justify-between items-center mb-8">
        <span class="tribe-emoji">${t.avatar}</span>
        <span class="tribe-level">${t.level}</span>
      </div>
      <h4 style="margin-bottom:4px">${t.name}</h4>
      <div class="text-xs text-muted mb-8">${t.subject} · ${t.university}</div>
      <p class="text-sm mb-12" style="color:var(--text-secondary)">${t.description.substring(0, 80)}...</p>
      <div class="progress-bar mb-8"><div class="progress-fill" style="width:${t.progress}%"></div></div>
      <div class="flex justify-between items-center text-xs text-muted mb-12">
        <span>Group Progress: ${t.progress}%</span>
        <span>${t.currentMembers}/${t.maxMembers} members</span>
      </div>
      <div class="flex justify-between items-center">
        <div class="points-badge">⚡ ${t.points.toLocaleString()} pts</div>
        <button class="btn ${isMember ? 'btn-ghost' : 'btn-primary'} btn-sm" onclick="event.stopPropagation();joinTribe('${t.id}',this)">${isMember ? 'View Tribe' : 'Join Tribe'}</button>
      </div>
    </div>`;
  }

  window.joinTribe = function (id, btn) {
    const tribe = DB.tribes.find(t => t.id === id);
    if (!tribe) return;
    if (tribe.members.includes(DB.currentUser.id)) {
      showTribe(id);
    } else {
      tribe.members.push(DB.currentUser.id);
      tribe.currentMembers++;
      btn.textContent = 'View Tribe';
      btn.className = 'btn btn-ghost btn-sm';
      toast(`Joined ${tribe.name}! 🎉 Welcome to the tribe!`);
      DB.currentUser.points += 100;
    }
  };

  window.showTribe = function (id) {
    const tribe = DB.tribes.find(t => t.id === id);
    if (!tribe) return;
    const view = document.getElementById('tribe-detail-view');
    const isMember = tribe.members.includes(DB.currentUser.id);
    document.getElementById('tribe-detail-content').innerHTML = `
      <div style="padding:16px">
        <div style="text-align:center;padding:24px 0;border-bottom:1px solid var(--border);margin-bottom:16px">
          <div style="font-size:3rem;margin-bottom:8px">${tribe.avatar}</div>
          <h2>${tribe.name}</h2>
          <div class="text-sm text-muted">${tribe.subject} · ${tribe.university}</div>
          <div class="tribe-level mt-8">${tribe.level}</div>
        </div>
        <p style="color:var(--text-secondary);margin-bottom:16px">${tribe.description}</p>
        <div class="stats-row mb-16">
          <div class="stat-box"><div class="stat-value">${tribe.currentMembers}</div><div class="stat-label">Members</div></div>
          <div class="stat-box"><div class="stat-value">${tribe.progress}%</div><div class="stat-label">Progress</div></div>
          <div class="stat-box"><div class="stat-value">${tribe.goalsCompleted}</div><div class="stat-label">Goals Done</div></div>
        </div>
        <div class="card mb-16" style="padding:12px">
          <div class="flex justify-between mb-8">
            <div class="text-xs text-muted">OVERALL PROGRESS</div>
            <div class="text-xs text-green">${tribe.goalsCompleted}/${tribe.totalGoals} goals</div>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${tribe.progress}%"></div></div>
        </div>
        <div class="card mb-16" style="padding:12px">
          <div class="text-xs text-muted mb-8">MEETING SCHEDULE</div>
          <div style="font-weight:600">${tribe.meetingDays}</div>
          <div class="text-sm text-secondary">Regular study sessions</div>
        </div>
        ${isMember ? `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <button class="btn btn-primary" onclick="toast('Opening tribe chat...')">💬 Tribe Chat</button>
          <button class="btn btn-outline" onclick="toast('Goals updated!')">📋 Goals</button>
          <button class="btn btn-ghost" onclick="toast('Resource shared!')">📁 Resources</button>
          <button class="btn btn-ghost" onclick="toast('Schedule updated!')">📅 Schedule</button>
        </div>` : `<button class="btn btn-primary btn-full" onclick="joinTribe('${tribe.id}',this)">Join This Tribe</button>`}
      </div>
    `;
    view.classList.add('open');
  };

  /* ============================================================
     RENDER — MARKETPLACE
     ============================================================ */
  function renderMarket() {
    const container = document.getElementById('market-listings');
    if (!container) return;
    const filter = activeFilters.market;
    let listings = [...DB.listings];
    if (filter !== 'all') listings = listings.filter(l => l.category === filter);
    container.innerHTML = listings.map(l => renderListing(l)).join('');
  }

  function renderListing(l) {
    const user = DB.getUser(l.userId);
    const categoryColors = { textbooks: 'var(--green)', notes: 'var(--orange)', equipment: 'var(--purple)', tutoring: 'var(--yellow)' };
    return `
    <div class="card mb-12" style="padding:16px;cursor:pointer" onclick="showListing('${l.id}')">
      <div class="flex gap-12 items-start">
        <div style="width:64px;height:64px;background:var(--bg-elevated);border-radius:var(--radius-sm);display:flex;align-items:center;justify-content:center;font-size:2rem;flex-shrink:0">${l.image}</div>
        <div style="flex:1">
          <div class="flex justify-between mb-4">
            <h4 style="font-size:0.9375rem;line-height:1.3">${l.title}</h4>
          </div>
          <div style="font-size:1.125rem;font-weight:800;color:${categoryColors[l.category] || 'var(--green)'};margin-bottom:6px">${DB.formatCurrency(l.price, l.currency)}</div>
          <div class="flex gap-8 text-xs text-muted">
            ${l.condition ? `<span>📦 ${l.condition}</span>` : ''}
            <span>👁️ ${l.views} views</span>
            <span>🏫 ${l.university.split(' ').slice(0, 2).join(' ')}</span>
          </div>
        </div>
      </div>
    </div>`;
  }

  window.showListing = function (id) {
    const l = DB.listings.find(x => x.id === id);
    const user = DB.getUser(l?.userId);
    if (!l || !user) return;
    const modal = document.getElementById('listing-modal');
    document.getElementById('listing-modal-content').innerHTML = `
      <div style="text-align:center;margin-bottom:16px">
        <div style="font-size:4rem;margin-bottom:8px">${l.image}</div>
        <h3>${l.title}</h3>
        <div style="font-size:1.5rem;font-weight:800;color:var(--green);margin-top:4px">${DB.formatCurrency(l.price, l.currency)}</div>
      </div>
      <div class="card mb-12" style="padding:12px">
        <div class="text-xs text-muted mb-4">DESCRIPTION</div>
        <p style="font-size:0.9rem;color:var(--text-secondary)">${l.description}</p>
      </div>
      <div class="card mb-16" style="padding:12px">
        <div class="flex items-center gap-8">
          <div class="avatar avatar-sm" style="background:${user.avatarColor}20;color:${user.avatarColor}">${user.avatar}</div>
          <div>
            <div style="font-weight:600;font-size:0.875rem">${user.name}</div>
            <div class="text-xs text-muted">${user.university}</div>
          </div>
          <div class="points-badge" style="margin-left:auto">⭐ Trusted</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <button class="btn btn-primary" onclick="toast('Message sent to seller! 📩');closeModal('listing-modal')">💬 Message Seller</button>
        <button class="btn btn-outline" onclick="toast('Added to watchlist! 👀');closeModal('listing-modal')">👀 Watch</button>
      </div>
    `;
    openModal('listing-modal');
  };

  /* ============================================================
     RENDER — OPPORTUNITIES
     ============================================================ */
  function renderOpps() {
    const container = document.getElementById('opps-list');
    if (!container) return;
    const filter = activeFilters.opps;
    let opps = [...DB.opportunities];
    if (filter !== 'all') opps = opps.filter(o => o.type === filter);
    container.innerHTML = opps.map(o => renderOppCard(o)).join('');
  }

  function renderOppCard(o) {
    const daysLeft = Math.ceil((new Date(o.deadline) - Date.now()) / 86400000);
    return `
    <div class="opp-card mb-12" onclick="showOpp('${o.id}')">
      <div class="flex justify-between items-center mb-8">
        <span class="opp-badge ${o.type}">${o.type}</span>
        ${o.urgent ? '<span style="color:var(--orange);font-size:0.75rem;font-weight:700">🔥 URGENT</span>' : `<span class="text-xs text-muted">${daysLeft > 0 ? daysLeft + 'd left' : 'Expired'}</span>`}
      </div>
      <h4 style="margin-bottom:4px">${o.title}</h4>
      <div class="text-sm text-muted mb-8">${o.provider} · ${o.country}</div>
      <p class="text-sm mb-12" style="color:var(--text-secondary)">${o.description.substring(0, 100)}...</p>
      <div class="flex justify-between items-center">
        <div style="font-weight:700;color:var(--green);font-size:0.9375rem">${o.amount}</div>
        <div class="text-xs text-muted">📅 ${o.deadline}</div>
      </div>
    </div>`;
  }

  window.showOpp = function (id) {
    const o = DB.opportunities.find(x => x.id === id);
    if (!o) return;
    const daysLeft = Math.ceil((new Date(o.deadline) - Date.now()) / 86400000);
    document.getElementById('opp-detail-content').innerHTML = `
      <div style="padding:16px">
        <div class="flex justify-between items-center mb-16">
          <span class="opp-badge ${o.type}">${o.type}</span>
          ${o.urgent ? '<span style="color:var(--orange);font-weight:700">🔥 URGENT - ${daysLeft}d left</span>' : `<span class="text-sm text-muted">${daysLeft}d left</span>`}
        </div>
        <h2 style="margin-bottom:8px">${o.title}</h2>
        <div class="text-sm text-muted mb-16">${o.provider} · ${o.country}</div>
        <div class="card mb-16" style="padding:12px">
          <div style="font-size:1.5rem;font-weight:800;color:var(--green)">${o.amount}</div>
          <div class="text-sm text-muted">Award/Value</div>
        </div>
        <p style="color:var(--text-secondary);margin-bottom:16px">${o.description}</p>
        <div class="card mb-16" style="padding:12px">
          <div class="text-xs text-muted mb-8">ELIGIBILITY</div>
          <div style="font-weight:600">${o.eligibility.join(', ')}</div>
          <div class="text-sm text-muted">Year: ${o.year.join(', ')}</div>
        </div>
        <div class="card mb-16" style="padding:12px">
          <div class="flex justify-between">
            <div><div class="text-xs text-muted">DEADLINE</div><div style="font-weight:700;color:var(--orange)">${o.deadline}</div></div>
            <div><div class="text-xs text-muted">APPLICANTS</div><div style="font-weight:700">${o.applicants.toLocaleString()}</div></div>
          </div>
        </div>
        <button class="btn btn-primary btn-full btn-lg" onclick="toast('Application started! Good luck! 🎯');closeDetailView('opp-detail-view')">Apply Now</button>
        <button class="btn btn-ghost btn-full mt-8" onclick="toast('Saved to your opportunities!')">Save Opportunity</button>
      </div>
    `;
    document.getElementById('opp-detail-view').classList.add('open');
  };

  /* ============================================================
     RENDER — EVENTS
     ============================================================ */
  function renderEvents() {
    const container = document.getElementById('events-list');
    if (!container) return;
    container.innerHTML = DB.events.map(e => `
      <div class="card mb-12" style="overflow:hidden;cursor:pointer">
        <div style="padding:16px;background:var(--bg-elevated);display:flex;align-items:center;gap:12px">
          <div style="font-size:2.5rem">${e.image}</div>
          <div>
            <h4>${e.title}</h4>
            <div class="text-sm text-muted">${e.date} · ${e.time}</div>
            <div class="text-xs" style="color:var(--green)">${e.location}</div>
          </div>
        </div>
        <div style="padding:12px 16px">
          <p class="text-sm mb-12">${e.description.substring(0, 120)}...</p>
          <div class="flex justify-between items-center">
            <div class="flex gap-12 text-xs text-muted">
              <span>✅ ${e.attending} attending</span>
              <span>👁️ ${e.interested} interested</span>
            </div>
            <div class="flex gap-8">
              <button class="btn btn-outline btn-sm" onclick="toast('Marked as interested!')">Interested</button>
              <button class="btn btn-primary btn-sm" onclick="toast('You\'re attending! 🎉')">Attend</button>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  }

  /* ============================================================
     RENDER — ARENA
     ============================================================ */
  function renderArena() {
    const comp = DB.arenaCompetitions[0];
    const container = document.getElementById('arena-leaderboard');
    if (!container) return;
    container.innerHTML = comp.leaderboard.map((item, i) => `
      <div class="leaderboard-item">
        <div class="rank-badge rank-${i < 3 ? i + 1 : 'other'}">${item.rank}</div>
        <div style="flex:1">
          <div style="font-weight:600;font-size:0.9375rem">${item.university}</div>
          <div class="text-xs text-muted">University Score</div>
        </div>
        <div style="font-family:'Syne',sans-serif;font-weight:800;font-size:1.125rem;color:${i === 0 ? 'var(--yellow)' : 'var(--text-primary)'}">${item.score.toLocaleString()}</div>
      </div>
    `).join('');
    const timeEl = document.getElementById('arena-countdown');
    if (timeEl) {
      const diff = comp.endsIn - Date.now();
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      timeEl.textContent = `${h}h ${m}m remaining`;
    }
  }

  /* ============================================================
     RENDER — PROFILE
     ============================================================ */
  function renderProfile() {
    const u = DB.currentUser;
    const profileContent = document.getElementById('profile-main');
    if (!profileContent) return;
    profileContent.innerHTML = `
      <div class="profile-cover"></div>
      <div class="profile-avatar-wrap" style="display:flex;justify-content:space-between;align-items:flex-end">
        <div class="avatar ${u.verified ? 'avatar-verified' : ''}" style="background:${u.avatarColor}20;color:${u.avatarColor};width:80px;height:80px;font-size:1.75rem;border:4px solid var(--bg-base)">${u.avatar}</div>
        <button class="btn btn-ghost btn-sm" onclick="openModal('edit-profile-modal')">Edit Profile</button>
      </div>
      <div style="padding:12px 16px 16px">
        <h2 style="margin-bottom:2px">${u.name}</h2>
        <div class="text-sm text-muted mb-4">@${u.username}</div>
        <p class="text-sm mb-12" style="color:var(--text-secondary)">${u.bio}</p>
        <div class="flex gap-8 mb-12 text-sm">
          <span style="color:var(--text-secondary)">📍 ${u.location}</span>
          <span style="color:var(--text-secondary)">🎓 Year ${u.year}</span>
        </div>
        <div class="stats-row mb-16">
          <div class="stat-box"><div class="stat-value">${u.followers}</div><div class="stat-label">Followers</div></div>
          <div class="stat-box"><div class="stat-value">${u.following}</div><div class="stat-label">Following</div></div>
          <div class="stat-box"><div class="stat-value">${u.points.toLocaleString()}</div><div class="stat-label">Points</div></div>
        </div>
        <div class="card mb-12" style="padding:12px">
          <div class="text-xs text-muted mb-8">UNIVERSITY</div>
          <div style="font-weight:700">${u.university}</div>
          <div class="text-sm text-secondary">${u.course} · Year ${u.year}</div>
        </div>
        <div class="card mb-16" style="padding:12px">
          <div class="flex justify-between items-center mb-8">
            <div class="text-xs text-muted">KURA SCORE</div>
            <div class="points-badge">⚡ Level 4</div>
          </div>
          <div class="progress-bar mb-4"><div class="progress-fill" style="width:72%"></div></div>
          <div class="text-xs text-muted">1,240 / 1,500 XP to Level 5</div>
        </div>
        <div class="section-title mb-8">My Tribes</div>
        <div class="scroll-x" style="margin-bottom:16px">
          ${DB.tribes.filter(t => t.members.includes(u.id)).map(t => `
            <div class="scroll-x-item card" style="padding:12px;min-width:140px;text-align:center;cursor:pointer" onclick="navigate('tribes')">
              <div style="font-size:1.75rem;margin-bottom:4px">${t.avatar}</div>
              <div style="font-size:0.8125rem;font-weight:600">${t.name}</div>
              <div class="text-xs text-muted">${t.subject}</div>
            </div>
          `).join('')}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <button class="btn btn-ghost" onclick="navigate('papers')">📄 Past Papers</button>
          <button class="btn btn-ghost" onclick="navigate('timetable')">📅 Timetable</button>
          <button class="btn btn-ghost" onclick="navigate('grades')">📊 Grades</button>
          <button class="btn btn-ghost" onclick="navigate('finance')">💰 Finance</button>
        </div>
        <button class="btn btn-ghost btn-full mt-16" onclick="logout()" style="color:var(--orange);border-color:var(--orange)">Sign Out</button>
      </div>
    `;
  }

  window.logout = function () {
    localStorage.removeItem('kura_loggedin');
    isLoggedIn = false;
    navigate('login');
    toast('Signed out successfully');
  };

  /* ============================================================
     RENDER — NOTIFICATIONS
     ============================================================ */
  function renderNotifs() {
    const container = document.getElementById('notifs-list');
    if (!container) return;
    container.innerHTML = DB.notifications.map(n => `
      <div class="notif-item ${n.read ? '' : 'unread'}" onclick="markRead('${n.id}',this)">
        <div class="notif-icon">${n.icon}</div>
        <div style="flex:1">
          <p style="font-size:0.875rem;color:var(--text-primary)">${n.message}</p>
          <div class="text-xs text-muted mt-4">${DB.timeAgo(n.timestamp)}</div>
        </div>
        ${!n.read ? '<div class="notif-dot"></div>' : ''}
      </div>
    `).join('');
  }

  window.markRead = function (id, el) {
    const n = DB.notifications.find(x => x.id === id);
    if (n) { n.read = true; el.classList.remove('unread'); el.querySelector('.notif-dot')?.remove(); updateNavBadges(); }
  };

  /* ============================================================
     RENDER — MESSAGES
     ============================================================ */
  function renderMessages() {
    const container = document.getElementById('messages-list');
    if (!container) return;
    const conversations = Object.keys(DB.messages);
    container.innerHTML = conversations.map(userId => {
      const user = DB.getUser(userId);
      const msgs = DB.messages[userId];
      const last = msgs[msgs.length - 1];
      return `
      <div class="notif-item" style="cursor:pointer" onclick="openChat('${userId}')">
        <div class="avatar" style="background:${user?.avatarColor}20;color:${user?.avatarColor}">${user?.avatar}</div>
        <div style="flex:1">
          <div class="flex justify-between mb-2">
            <strong style="font-size:0.9375rem">${user?.name}</strong>
            <span class="text-xs text-muted">${DB.timeAgo(last.time)}</span>
          </div>
          <div class="text-sm text-secondary">${last.from === 'me' ? 'You: ' : ''}${last.text.substring(0, 50)}...</div>
          <div class="text-xs text-muted">${user?.university}</div>
        </div>
      </div>`;
    }).join('');
  }

  window.openChat = function (userId) {
    const user = DB.getUser(userId);
    if (!user) return;
    const view = document.getElementById('chat-view');
    document.getElementById('chat-user-name').textContent = user.name;
    document.getElementById('chat-user-info').textContent = user.university;
    const msgs = DB.messages[userId] || [];
    renderChatMessages(userId, msgs);
    view.classList.add('open');
    view.dataset.userId = userId;
  };

  function renderChatMessages(userId, msgs) {
    const container = document.getElementById('chat-messages');
    container.innerHTML = msgs.map(m => `
      <div style="display:flex;flex-direction:column;align-items:${m.from === 'me' ? 'flex-end' : 'flex-start'};margin-bottom:8px">
        <div class="chat-bubble ${m.from === 'me' ? 'sent' : 'received'}">${m.text}</div>
        <div class="chat-time">${DB.timeAgo(m.time)}</div>
      </div>
    `).join('');
    container.scrollTop = container.scrollHeight;
  }

  /* ============================================================
     RENDER — WALL
     ============================================================ */
  function renderWall() {
    const container = document.getElementById('wall-posts');
    if (!container) return;
    container.innerHTML = DB.wallPosts.map(w => `
      <div class="wall-post">
        <div class="wall-anonymous">
          ${w.anonymous ? `<div class="anon-avatar">🎭</div><span class="text-sm text-muted">Anonymous Student</span>` :
        `<div class="avatar avatar-sm" style="background:var(--green-dim);color:var(--green)">${DB.getUser(w.userId)?.avatar || '?'}</div><span class="text-sm">${DB.getUser(w.userId)?.name || 'Student'}</span>`}
          <span class="wall-tag ${w.tag}" style="margin-left:auto">${w.tag}</span>
        </div>
        <p style="color:var(--text-primary);margin-bottom:12px;line-height:1.6">${w.content}</p>
        <div class="flex gap-12 items-center text-sm text-muted">
          <button class="post-action" onclick="supportWall('${w.id}',this)">🤝 <span>${w.support + (supportedWall.has(w.id) ? 1 : 0)}</span></button>
          <button class="post-action">💬 ${w.comments}</button>
          <span style="margin-left:auto">${DB.timeAgo(w.timestamp)}</span>
        </div>
      </div>
    `).join('');
  }

  window.supportWall = function (id, btn) {
    if (supportedWall.has(id)) return;
    supportedWall.add(id);
    const span = btn.querySelector('span');
    const post = DB.wallPosts.find(w => w.id === id);
    if (span && post) span.textContent = post.support + 1;
    toast('Your support means a lot 🤝');
  };

  /* ============================================================
     RENDER — DEALS
     ============================================================ */
  function renderDeals() {
    const container = document.getElementById('deals-list');
    if (!container) return;
    container.innerHTML = DB.deals.map(d => `
      <div class="deal-card mb-8">
        <div class="deal-icon">${d.icon}</div>
        <div style="flex:1">
          <div style="font-weight:600">${d.name}</div>
          <div class="text-xs text-muted">${d.category} · ${d.location}</div>
          ${d.verified ? '<div class="text-xs" style="color:var(--green)">✓ Verified by students</div>' : ''}
        </div>
        <div class="deal-discount">${d.discount}</div>
      </div>
    `).join('');
  }

  /* ============================================================
     RENDER — PAST PAPERS
     ============================================================ */
  function renderPapers() {
    const container = document.getElementById('papers-list');
    if (!container) return;
    container.innerHTML = DB.papers.map(p => `
      <div class="card mb-8" style="padding:14px;cursor:pointer" onclick="downloadPaper('${p.id}')">
        <div class="flex items-center gap-12">
          <div style="font-size:2rem">📄</div>
          <div style="flex:1">
            <h4 style="font-size:0.9375rem">${p.subject}</h4>
            <div class="text-xs text-muted">${p.university} · ${p.course}</div>
            <div class="text-xs text-muted">${p.year} · Semester ${p.semester}</div>
            <div class="flex gap-8 mt-4 text-xs">
              <span style="color:var(--yellow)">⭐ ${p.rating}</span>
              <span class="text-muted">⬇️ ${p.downloads} downloads</span>
              <span class="text-muted">📦 ${p.fileSize}</span>
            </div>
          </div>
          <button class="btn btn-primary btn-sm">Get</button>
        </div>
      </div>
    `).join('');
  }

  window.downloadPaper = function (id) {
    toast('Downloading past paper... ⬇️');
    setTimeout(() => toast('Past paper ready! Good luck with your studies 📚'), 1500);
  };

  /* ============================================================
     RENDER — TIMETABLE
     ============================================================ */
  function renderTimetable() {
    const container = document.getElementById('timetable-content');
    if (!container) return;
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const sampleTimetable = timetable.length > 0 ? timetable : [
      { day: 'Monday', time: '08:00', subject: 'Data Structures', location: 'LH1', color: 'var(--green)' },
      { day: 'Monday', time: '10:00', subject: 'Linear Algebra', location: 'LH3', color: 'var(--purple)' },
      { day: 'Tuesday', time: '09:00', subject: 'Software Engineering', location: 'Lab 2', color: 'var(--orange)' },
      { day: 'Wednesday', time: '08:00', subject: 'Data Structures', location: 'LH1', color: 'var(--green)' },
      { day: 'Thursday', time: '11:00', subject: 'Networks', location: 'LH2', color: 'var(--yellow)' },
      { day: 'Friday', time: '10:00', subject: 'Linear Algebra', location: 'LH3', color: 'var(--purple)' },
    ];
    container.innerHTML = days.map(day => {
      const classes = sampleTimetable.filter(c => c.day === day);
      return `
        <div class="mb-16">
          <div class="section-title mb-8" style="padding:0 16px">${day}</div>
          <div style="padding:0 16px">
            ${classes.length === 0 ? '<div class="text-sm text-muted" style="padding:8px 0">No classes</div>' :
          classes.map(c => `
              <div class="card mb-8" style="padding:12px;border-left:3px solid ${c.color}">
                <div class="flex justify-between items-center">
                  <div>
                    <div style="font-weight:600">${c.subject}</div>
                    <div class="text-xs text-muted">${c.time} · ${c.location}</div>
                  </div>
                  <button class="btn btn-ghost btn-sm" style="padding:4px 8px;font-size:0.75rem" onclick="toast('Reminder set! ⏰')">🔔</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');
  }

  /* ============================================================
     RENDER — GRADES
     ============================================================ */
  function renderGrades() {
    const container = document.getElementById('grades-content');
    if (!container) return;
    const sampleGrades = grades.length > 0 ? grades : [
      { subject: 'Data Structures', score: 82, grade: 'A', credits: 4 },
      { subject: 'Linear Algebra', score: 76, grade: 'B+', credits: 3 },
      { subject: 'Software Engineering', score: 88, grade: 'A', credits: 4 },
      { subject: 'Networks', score: 71, grade: 'B', credits: 3 },
    ];
    const gpa = (sampleGrades.reduce((sum, g) => sum + (g.score / 25), 0) / sampleGrades.length).toFixed(2);
    container.innerHTML = `
      <div style="padding:16px">
        <div class="card mb-16" style="padding:16px;text-align:center;background:var(--green-dim);border-color:var(--green)">
          <div style="font-size:3rem;font-weight:800;font-family:'Syne',sans-serif;color:var(--green)">${gpa}</div>
          <div class="text-sm text-secondary">Current GPA (estimated)</div>
        </div>
        ${sampleGrades.map(g => `
          <div class="card mb-8" style="padding:14px">
            <div class="flex justify-between items-center">
              <div>
                <div style="font-weight:600">${g.subject}</div>
                <div class="text-xs text-muted">${g.credits} credit units</div>
              </div>
              <div style="text-align:right">
                <div style="font-size:1.25rem;font-weight:800;color:${g.score >= 80 ? 'var(--green)' : g.score >= 70 ? 'var(--yellow)' : 'var(--orange)'}">${g.grade}</div>
                <div class="text-xs text-muted">${g.score}%</div>
              </div>
            </div>
            <div class="progress-bar mt-8" style="height:4px">
              <div class="progress-fill" style="width:${g.score}%;background:${g.score >= 80 ? 'var(--green)' : g.score >= 70 ? 'var(--yellow)' : 'var(--orange)'}"></div>
            </div>
          </div>
        `).join('')}
        <button class="btn btn-outline btn-full mt-8" onclick="openModal('add-grade-modal')">+ Add Grade</button>
      </div>
    `;
  }

  /* ============================================================
     RENDER — FINANCE
     ============================================================ */
  function renderFinance() {
    const container = document.getElementById('finance-content');
    if (!container) return;
    const spent = budget.expenses.reduce((sum, e) => sum + e.amount, 0);
    const remaining = budget.income - spent;
    const percentage = Math.round((spent / budget.income) * 100);
    const categories = budget.expenses.length > 0 ? budget.expenses : [
      { name: 'Food', amount: 120000, icon: '🍽️' },
      { name: 'Transport', amount: 45000, icon: '🚕' },
      { name: 'Stationery', amount: 25000, icon: '✏️' },
      { name: 'Data/Internet', amount: 30000, icon: '📶' }
    ];
    const totalSpent = categories.reduce((s, c) => s + c.amount, 0);
    container.innerHTML = `
      <div style="padding:16px">
        <div class="stats-row mb-16">
          <div class="stat-box"><div class="stat-value" style="color:var(--green)">${DB.formatCurrency(budget.income)}</div><div class="stat-label">Monthly Budget</div></div>
          <div class="stat-box"><div class="stat-value" style="color:${remaining < 100000 ? 'var(--orange)' : 'var(--text-primary)'}">${DB.formatCurrency(budget.income - totalSpent)}</div><div class="stat-label">Remaining</div></div>
        </div>
        <div class="card mb-16" style="padding:14px">
          <div class="flex justify-between text-sm mb-8">
            <span style="color:var(--text-secondary)">Spent this month</span>
            <span style="font-weight:700">${Math.round((totalSpent / budget.income) * 100)}%</span>
          </div>
          <div class="progress-bar" style="height:10px">
            <div class="progress-fill" style="width:${Math.min(100, Math.round((totalSpent / budget.income) * 100))}%;background:${totalSpent / budget.income > 0.8 ? 'var(--orange)' : 'var(--green)'}"></div>
          </div>
          <div class="flex justify-between text-xs text-muted mt-4">
            <span>${DB.formatCurrency(totalSpent)} spent</span>
            <span>${DB.formatCurrency(budget.income)} budget</span>
          </div>
        </div>
        <div class="section-title mb-8">Spending Breakdown</div>
        ${categories.map(c => `
          <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border)">
            <span style="font-size:1.5rem">${c.icon}</span>
            <div style="flex:1">
              <div style="font-weight:500">${c.name}</div>
              <div class="progress-bar mt-4" style="height:3px"><div class="progress-fill" style="width:${Math.round((c.amount / budget.income) * 100)}%"></div></div>
            </div>
            <div style="font-weight:700">${DB.formatCurrency(c.amount)}</div>
          </div>
        `).join('')}
        <button class="btn btn-outline btn-full mt-16" onclick="openModal('add-expense-modal')">+ Log Expense</button>
      </div>
    `;
  }

  /* ============================================================
     RENDER — CITY GUIDE
     ============================================================ */
  function renderGuide() {
    const container = document.getElementById('guide-list');
    if (!container) return;
    const categories = ['Food', 'Study', 'Transport', 'Health'];
    container.innerHTML = categories.map(cat => {
      const items = DB.cityGuide.filter(g => g.category === cat);
      if (!items.length) return '';
      return `
        <div class="section-header"><div class="section-title">${cat}</div></div>
        ${items.map(g => `
          <div class="card mb-8" style="padding:14px;margin:0 16px 8px;cursor:pointer">
            <div class="flex items-center gap-12">
              <div style="font-size:1.75rem">${g.icon}</div>
              <div style="flex:1">
                <div class="flex justify-between">
                  <div style="font-weight:600">${g.name}</div>
                  ${g.verified ? '<span style="color:var(--green);font-size:0.75rem">✓</span>' : ''}
                </div>
                <div class="text-xs text-muted">${g.location}</div>
                <p class="text-sm mt-4" style="color:var(--text-secondary)">${g.description}</p>
                <div class="flex gap-8 mt-4 text-xs text-muted">
                  <span>⭐ ${g.rating}</span>
                  <span>${g.reviews} reviews</span>
                </div>
              </div>
            </div>
          </div>
        `).join('')}
      `;
    }).join('');
  }

  /* ============================================================
     MODAL HELPERS
     ============================================================ */
  window.openModal = function (id) {
    document.getElementById(id)?.classList.add('open');
  };
  window.closeModal = function (id) {
    document.getElementById(id)?.classList.remove('open');
  };
  window.closeDetailView = function (id) {
    document.getElementById(id)?.classList.remove('open');
  };

  /* ============================================================
     POST CREATION
     ============================================================ */
  function submitPost() {
    const textarea = document.getElementById('post-textarea');
    const content = textarea?.value.trim();
    if (!content) { toast('Write something first!', 'error'); return; }
    const newPost = {
      id: 'p' + Date.now(),
      userId: DB.currentUser.id,
      type: 'post',
      content,
      likes: 0, comments: 0, shares: 0,
      timestamp: Date.now(),
      tags: [],
      university: DB.currentUser.university
    };
    DB.posts.unshift(newPost);
    closeModal('compose-modal');
    textarea.value = '';
    toast('Post published! +10 points 🎉');
    DB.currentUser.points += 10;
    renderFeed();
  }

  /* ============================================================
     SEARCH
     ============================================================ */
  function handleSearch(query, context) {
    if (!query.trim()) { renderScreen(context); return; }
    const q = query.toLowerCase();
    if (context === 'ask') {
      const results = DB.questions.filter(x =>
        x.title.toLowerCase().includes(q) || x.subject.toLowerCase().includes(q) || x.tags.some(t => t.includes(q))
      );
      const container = document.getElementById('ask-questions');
      if (container) container.innerHTML = results.length > 0 ? results.map(renderQuestionCard).join('') : '<div class="empty-state"><div class="empty-icon">🔍</div><div class="empty-title">No questions found</div><div class="empty-desc">Try different keywords</div></div>';
    }
    if (context === 'market') {
      const results = DB.listings.filter(x => x.title.toLowerCase().includes(q) || x.description.toLowerCase().includes(q));
      const container = document.getElementById('market-listings');
      if (container) container.innerHTML = results.length > 0 ? results.map(renderListing).join('') : '<div class="empty-state"><div class="empty-icon">🛒</div><div class="empty-title">No listings found</div></div>';
    }
  }

  /* ============================================================
     QUIZ / ARENA
     ============================================================ */
  let quizState = { current: 0, score: 0, questions: [] };
  const quizQuestions = [
    { q: 'What is the capital of Uganda?', options: ['Nairobi', 'Kampala', 'Dar es Salaam', 'Kigali'], answer: 1 },
    { q: 'What does CPU stand for?', options: ['Central Processing Unit', 'Computer Power Unit', 'Core Processing Unit', 'Central Program Unit'], answer: 0 },
    { q: 'What year did Uganda gain independence?', options: ['1960', '1961', '1962', '1963'], answer: 2 },
    { q: 'Which is the largest lake in Africa?', options: ['Lake Tanganyika', 'Lake Malawi', 'Lake Victoria', 'Lake Turkana'], answer: 2 },
    { q: 'What is H2O?', options: ['Hydrogen Peroxide', 'Water', 'Oxygen Gas', 'Helium'], answer: 1 },
  ];

  window.startQuiz = function () {
    quizState = { current: 0, score: 0, questions: quizQuestions };
    renderQuizQuestion();
    openModal('quiz-modal');
  };

  function renderQuizQuestion() {
    const q = quizState.questions[quizState.current];
    if (!q) { showQuizResult(); return; }
    document.getElementById('quiz-content').innerHTML = `
      <div style="padding:16px">
        <div class="flex justify-between items-center mb-16">
          <div class="text-sm text-muted">Question ${quizState.current + 1}/${quizState.questions.length}</div>
          <div class="points-badge">Score: ${quizState.score}</div>
        </div>
        <div class="progress-bar mb-16"><div class="progress-fill" style="width:${((quizState.current) / quizState.questions.length) * 100}%"></div></div>
        <h3 style="margin-bottom:20px;line-height:1.4">${q.q}</h3>
        <div style="display:flex;flex-direction:column;gap:10px">
          ${q.options.map((opt, i) => `
            <button class="btn btn-ghost btn-full" style="justify-content:flex-start;text-align:left" onclick="answerQuiz(${i})">${String.fromCharCode(65 + i)}. ${opt}</button>
          `).join('')}
        </div>
      </div>
    `;
  }

  window.answerQuiz = function (index) {
    const q = quizState.questions[quizState.current];
    const correct = index === q.answer;
    if (correct) quizState.score += 100;
    const btns = document.querySelectorAll('#quiz-content .btn-ghost');
    btns.forEach((b, i) => {
      if (i === q.answer) b.style.borderColor = 'var(--green)';
      else if (i === index && !correct) b.style.borderColor = 'var(--orange)';
    });
    setTimeout(() => {
      quizState.current++;
      renderQuizQuestion();
    }, 800);
  };

  function showQuizResult() {
    document.getElementById('quiz-content').innerHTML = `
      <div style="padding:24px;text-align:center">
        <div style="font-size:3rem;margin-bottom:12px">🏆</div>
        <h2 style="margin-bottom:8px">Quiz Complete!</h2>
        <div style="font-size:3rem;font-weight:800;color:var(--green);font-family:'Syne',sans-serif">${quizState.score}</div>
        <div class="text-sm text-muted mb-16">Your score · ${quizState.score / 100}/${quizState.questions.length} correct</div>
        <div class="card" style="padding:12px;margin-bottom:16px">
          <div class="text-sm" style="color:var(--text-secondary)">Your score has been added to the leaderboard for <strong style="color:var(--text-primary)">${DB.currentUser.university}</strong></div>
        </div>
        <button class="btn btn-primary btn-full" onclick="closeModal('quiz-modal');toast('+${quizState.score} points earned! 🎉')">Claim Points</button>
      </div>
    `;
    DB.currentUser.points += quizState.score;
  }

  /* ============================================================
     LOGIN / ONBOARDING
     ============================================================ */
  window.handleLogin = function () {
    const email = document.getElementById('login-email')?.value;
    const pass = document.getElementById('login-password')?.value;
    if (!email || !pass) { toast('Please fill in all fields', 'error'); return; }
    if (!email.includes('@')) { toast('Enter a valid email', 'error'); return; }
    localStorage.setItem('kura_loggedin', 'true');
    isLoggedIn = true;
    toast('Welcome back to KURA! 👋');
    navigate('feed');
  };

  window.handleSignup = function () {
    navigate('onboarding');
  };

  window.handleOnboarding = function (step) {
    const steps = ['onboarding-1', 'onboarding-2', 'onboarding-3'];
    document.querySelectorAll('.onboarding-step').forEach(s => s.style.display = 'none');
    if (step < steps.length) {
      document.getElementById(steps[step]).style.display = 'flex';
    } else {
      localStorage.setItem('kura_loggedin', 'true');
      isLoggedIn = true;
      toast('Welcome to KURA! Your student journey starts now 🎉');
      navigate('feed');
    }
  };

  /* ============================================================
     GLOBAL NAVIGATE
     ============================================================ */
  window.navigate = navigate;
  window.toast = toast;

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    updateNavBadges();
    const hash = window.location.hash.slice(1);
    const validScreens = ['feed', 'explore', 'ask', 'tribes', 'market', 'opps', 'events', 'arena', 'profile', 'notifs', 'messages', 'wall', 'deals', 'papers', 'guide', 'timetable', 'grades', 'finance'];

    if (!isLoggedIn) {
      navigate('login', true);
      return;
    }

    if (hash && validScreens.includes(hash)) {
      navigate(hash, true);
    } else {
      navigate('feed', true);
    }

    // Filter chip handlers
    document.querySelectorAll('[data-filter]').forEach(chip => {
      chip.addEventListener('click', function () {
        const context = this.dataset.context;
        const filter = this.dataset.filter;
        document.querySelectorAll(`[data-context="${context}"]`).forEach(c => c.classList.remove('active'));
        this.classList.add('active');
        activeFilters[context] = filter;
        renderScreen(context);
      });
    });

    // Search inputs
    document.querySelectorAll('[data-search]').forEach(input => {
      input.addEventListener('input', function () { handleSearch(this.value, this.dataset.search); });
    });

    // Chat send
    document.getElementById('chat-send-btn')?.addEventListener('click', sendChatMessage);
    document.getElementById('chat-input')?.addEventListener('keypress', e => { if (e.key === 'Enter') sendChatMessage(); });

    // Modal backdrops close on backdrop click
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', function (e) {
        if (e.target === this) {
          const id = this.id;
          closeModal(id);
        }
      });
    });

    // Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => { });
    }
  }

  function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const text = input?.value.trim();
    if (!text) return;
    const view = document.getElementById('chat-view');
    const userId = view.dataset.userId;
    if (!DB.messages[userId]) DB.messages[userId] = [];
    DB.messages[userId].push({ from: 'me', text, time: Date.now() });
    input.value = '';
    renderChatMessages(userId, DB.messages[userId]);
  }

  // Wait for DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
