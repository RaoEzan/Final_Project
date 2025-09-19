

document.addEventListener('DOMContentLoaded', () => {
  initCalculator();
  initTodo();
  initProfileGenerator();
  initAccordion();
  initFeedbackForm();
});

function initCalculator() {
  const num1El = document.getElementById('num1');
  const num2El = document.getElementById('num2');
  const resultEl = document.getElementById('calcResult');
  const clearBtn = document.getElementById('calcClear');

  document.querySelectorAll('.calc-actions .op').forEach(btn => {
    btn.addEventListener('click', () => {
      const op = btn.dataset.op;
      calculate(op);
    });
  });

  clearBtn.addEventListener('click', () => {
    num1El.value = '';
    num2El.value = '';
    resultEl.textContent = 'Result will appear here';
  });

  function calculate(operator) {
    const n1 = num1El.value.trim();
    const n2 = num2El.value.trim();

    const a = parseFloat(n1);
    const b = parseFloat(n2);

    if (n1 === '' || n2 === '') {
      resultEl.textContent = '❌ Please enter both numbers';
      return;
    }
    if (isNaN(a) || isNaN(b)) {
      resultEl.textContent = '❌ Please enter valid numbers';
      return;
    }
    if (operator === '/' && b === 0) {
      resultEl.textContent = '⚠️ Cannot divide by zero';
      return;
    }

    let res;
    switch(operator) {
      case '+': res = a + b; break;
      case '-': res = a - b; break;
      case '*': res = a * b; break;
      case '/': res = a / b; break;
      default: res = '–';
    }
    resultEl.textContent = `✅ Result: ${res}`;
  }
}

function initTodo() {
  const input = document.getElementById('taskInput');
  const addBtn = document.getElementById('taskAdd');
  const clearAllBtn = document.getElementById('taskClearAll');
  const listEl = document.getElementById('taskList');
  const counterEl = document.getElementById('counter');
  const errorEl = document.getElementById('todoError');

  let tasks = JSON.parse(localStorage.getItem('cortexis_tasks') || '[]');

  function save() {
    localStorage.setItem('cortexis_tasks', JSON.stringify(tasks));
  }

  function render() {
    listEl.innerHTML = '';
    if (tasks.length === 0) {
      listEl.innerHTML = '<li class="muted">No tasks yet</li>';
    } else {
      tasks.forEach(task => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${escapeHtml(task.text)}</span>
          <span class="task-actions">
            <button aria-label="delete task" data-id="${task.id}" class="delete-btn">🗑️</button>
          </span>`;
        listEl.appendChild(li);
      });
    }
    counterEl.textContent = tasks.length;
  }

  addBtn.addEventListener('click', () => {
    const text = input.value.trim();
    if (text === '') {
      errorEl.textContent = 'Task cannot be empty';
      return;
    }
    errorEl.textContent = '';
    const newTask = { id: Date.now(), text };
    tasks.push(newTask);
    save();
    render();
    input.value = '';
    input.focus();
  });

  clearAllBtn.addEventListener('click', () => {
    if (!confirm('Clear all tasks?')) return;
    tasks = [];
    save();
    render();
  });

  listEl.addEventListener('click', (e) => {
    if (e.target.matches('.delete-btn')) {
      const id = Number(e.target.dataset.id);
      tasks = tasks.filter(t => t.id !== id);
      save();
      render();
    }
  });

  render();
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function initProfileGenerator() {
  const genBtn = document.getElementById('genUser');
  const spinner = document.getElementById('profileSpinner');
  const imgEl = document.getElementById('profileImage');
  const nameEl = document.getElementById('userName');
  const emailEl = document.getElementById('userEmail');
  const extraEl = document.getElementById('userExtra');
  const errorEl = document.getElementById('profileError');

  genBtn.addEventListener('click', fetchUser);
  fetchUser();

  async function fetchUser() {
    spinner.style.display = 'block';
    genBtn.disabled = true;
    errorEl.textContent = '';
    nameEl.textContent = 'Loading...';
    emailEl.textContent = '';
    extraEl.textContent = '';
    imgEl.src = '';

    try {
      const res = await fetch('https://randomuser.me/api/');
      if (!res.ok) throw new Error('Network error: ' + res.status);
      const data = await res.json();
      const user = data.results[0];

      
      nameEl.textContent = `${user.name.title} ${user.name.first} ${user.name.last}`;
      emailEl.textContent = user.email;
      extraEl.textContent = `${user.location.city}, ${user.location.country}`;
      
      imgEl.onload = () => {
        spinner.style.display = 'none';
        genBtn.disabled = false;
      };
      imgEl.onerror = () => {
        spinner.style.display = 'none';
        genBtn.disabled = false;
        errorEl.textContent = 'Image failed to load';
        imgEl.src = 'https://via.placeholder.com/120?text=No+Image';
      };
      imgEl.src = user.picture.large || 'https://via.placeholder.com/120?text=No+Image';
    } catch (err) {
      spinner.style.display = 'none';
      genBtn.disabled = false;
      nameEl.textContent = '—';
      emailEl.textContent = '';
      extraEl.textContent = '';
      errorEl.textContent = 'Failed to fetch user. Try again.';
      console.error(err);
    }
  }
}


function initAccordion() {
  const buttons = document.querySelectorAll('.acc-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      
      buttons.forEach(b => {
        if (b !== btn) {
          b.setAttribute('aria-expanded', 'false');
          document.getElementById(b.getAttribute('aria-controls')).hidden = true;
          b.querySelector('.arrow').textContent = '▸';
        }
      });

      
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      panel.hidden = expanded;
      btn.querySelector('.arrow').textContent = expanded ? '▸' : '▾';
    });

    
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); }
    });
  });
}


function initFeedbackForm() {
  const form = document.getElementById('feedbackForm');
  const successMsg = document.getElementById('successMessage');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

   
    document.querySelectorAll('.error').forEach(el => el.innerText = '');

    let isValid = true;
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const rating = document.getElementById('rating').value;
    const message = document.getElementById('message').value.trim();

   
    if (!name) {
      document.getElementById('nameError').innerText = 'Name is required.';
      isValid = false;
    }
   
    if (!email) {
      document.getElementById('emailError').innerText = 'Email is required.';
      isValid = false;
    } else if (!email.includes('@') || !email.includes('.')) {
      document.getElementById('emailError').innerText = 'Enter a valid email (must contain @ and .)';
      isValid = false;
    }
    if (!rating) {
      document.getElementById('ratingError').innerText = 'Please select a rating.';
      isValid = false;
    }
    if (!message) {
      document.getElementById('messageError').innerText = 'Message cannot be empty.';
      isValid = false;
    }

    if (!isValid) return;

    form.style.display = 'none';
    successMsg.style.display = 'block';

    console.log('Feedback received:', { name, email, rating, message });
  });
}
/* ------------------ End of File ------------------ */

