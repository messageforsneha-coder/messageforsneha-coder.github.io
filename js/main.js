// main.js - Contact form + persistent comments using localStorage
document.addEventListener('DOMContentLoaded', () => {
  handleContactForm();
  renderComments();
});

/* ---------------------------
   CONTACT FORM SUBMISSION
---------------------------- */
function handleContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = form.querySelector('#name')?.value.trim();
    const email = form.querySelector('#email')?.value.trim();
    const subject = form.querySelector('#subject')?.value.trim();
    const comments = form.querySelector('#comments')?.value.trim();

    if (!name || !email) {
      alert('⚠️ Please enter your name and email.');
      return;
    }

    const newComment = {
      name,
      email,
      subject,
      comments,
      date: new Date().toLocaleString()
    };

    saveComment(newComment);

    // Redirect to thank you page
    window.location.href = 'thankyou.html';
  });
}

/* ---------------------------
   SAVE COMMENT TO localStorage
---------------------------- */
function saveComment(comment) {
  const stored = JSON.parse(localStorage.getItem('explore_comments') || '[]');
  stored.unshift(comment); // latest comment first
  localStorage.setItem('explore_comments', JSON.stringify(stored));
}

/* ---------------------------
   RENDER COMMENTS ON PAGE
---------------------------- */
function renderComments() {
  const container = document.getElementById('comments-list');
  if (!container) return;

  let stored = JSON.parse(localStorage.getItem('explore_comments') || '[]');

  if (stored.length === 0) {
    container.innerHTML = '<p class="small">No comments yet — be the first!</p>';
    return;
  }

  container.innerHTML = '';
  stored.forEach((c, index) => {
    const div = document.createElement('div');
    div.className = 'comment card';

    div.innerHTML = `
      <strong>${escapeHtml(c.name)}</strong> 
      <span class="small">(${escapeHtml(c.date)})</span>
      <p>${escapeHtml(c.comments)}</p>
      ${c.subject ? `<div class="small">Subject: ${escapeHtml(c.subject)}</div>` : ''}
      <div style="margin-top:6px">
        <button class="btn-small" data-action="edit" data-index="${index}">Edit</button>
        <button class="btn-small" data-action="delete" data-index="${index}">Delete</button>
      </div>
    `;
    container.appendChild(div);
  });

  // Add event listeners for Edit/Delete
  container.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', handleCommentAction);
  });
}
function handleCommentAction(e) {
  const action = e.target.dataset.action;
  const index = parseInt(e.target.dataset.index);
  let stored = JSON.parse(localStorage.getItem('explore_comments') || '[]');

  if (action === 'delete') {
    if (confirm('Are you sure you want to delete this comment?')) {
      stored.splice(index, 1);
      localStorage.setItem('explore_comments', JSON.stringify(stored));
      renderComments();
    }
  }

  if (action === 'edit') {
    const comment = stored[index];
    const newComment = prompt('Edit your comment:', comment.comments);
    if (newComment !== null) {
      comment.comments = newComment;
      stored[index] = comment;
      localStorage.setItem('explore_comments', JSON.stringify(stored));
      renderComments();
    }
  }
}
document.addEventListener('DOMContentLoaded', function(){
  // Handle all per-place forms
  const placeForms = document.querySelectorAll('.place-form');
  placeForms.forEach(form => {
    form.addEventListener('submit', function(e){
      e.preventDefault();
      const wrapper = form.closest('.comments');
      const placeKey = wrapper.getAttribute('data-place');
      const name = form.querySelector('input[name="name"]').value.trim();
      const comment = form.querySelector('textarea[name="comment"]').value.trim();
      if(!name || !comment) return;

      let allComments = JSON.parse(localStorage.getItem('place_comments') || '{}');
      if(!allComments[placeKey]) allComments[placeKey] = [];
      allComments[placeKey].unshift({
        name: name,
        comment: comment,
        date: (new Date()).toLocaleString()
      });
      localStorage.setItem('place_comments', JSON.stringify(allComments));

      form.reset();
      loadPlaceComments(placeKey);
    });
  });

  // Load all place comments on page load
  document.querySelectorAll('.comments').forEach(wrapper=>{
    const placeKey = wrapper.getAttribute('data-place');
    loadPlaceComments(placeKey);
  });
});

// Render per-place comments
function loadPlaceComments(placeKey){
  const allComments = JSON.parse(localStorage.getItem('place_comments') || '{}');
  const comments = allComments[placeKey] || [];
  const list = document.getElementById(`comments-${placeKey}`);
  if(!list) return;

  if(comments.length === 0){
    list.innerHTML = '<p class="small">No comments yet — be the first!</p>';
  } else {
    list.innerHTML = '';
    comments.forEach(c=>{
      const div = document.createElement('div');
      div.className = 'comment card';
      div.style.marginTop = '6px';
      div.innerHTML = `
        <strong>${escapeHtml(c.name)}</strong> 
        <span class="small">(${escapeHtml(c.date)})</span>
        <p>${escapeHtml(c.comment)}</p>
      `;
      list.appendChild(div);
    });
  }
}

function escapeHtml(s){
  if(!s) return '';
  return s.replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}




/* ---------------------------
   HELPER - Escape HTML
---------------------------- */
function escapeHtml(s) {
  if (!s) return '';
  return s.replace(/[&<>"']/g, m => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
}
