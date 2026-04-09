(function () {
  const USERS_KEY = 'aaf_users';
  const SESSION_KEY = 'aaf_session';

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || {};
    } catch (error) {
      return {};
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (!errorElement) {
      return;
    }
    errorElement.textContent = message;
    errorElement.style.display = 'block';
  }

  function clearError(elementId) {
    const errorElement = document.getElementById(elementId);
    if (!errorElement) {
      return;
    }
    errorElement.textContent = '';
    errorElement.style.display = 'none';
  }

  function setupToggleButtons() {
    const buttons = document.querySelectorAll('.toggle-pw[data-target]');
    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        const targetId = button.getAttribute('data-target');
        const input = document.getElementById(targetId);
        if (!input) {
          return;
        }

        if (input.type === 'password') {
          input.type = 'text';
          button.textContent = '🙈';
          return;
        }

        input.type = 'password';
        button.textContent = '👁';
      });
    });
  }

  function setupRegister() {
    const registerButton = document.getElementById('register-btn');
    if (!registerButton) {
      return;
    }

    registerButton.addEventListener('click', function () {
      clearError('reg-error');

      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-pw').value;

      if (!name || !email || !password) {
        showError('reg-error', 'Completa todos los campos.');
        return;
      }
      if (password.length < 6) {
        showError('reg-error', 'La contraseña debe tener mínimo 6 caracteres.');
        return;
      }

      const users = getUsers();
      if (users[email]) {
        showError('reg-error', 'Ya existe una cuenta con ese correo.');
        return;
      }

      users[email] = { name: name, password: btoa(password) };
      saveUsers(users);
      localStorage.setItem(SESSION_KEY, JSON.stringify({ email: email, name: name }));
      alert('Registro exitoso. Ahora puedes usar la app completa.');
      window.location.href = '../bundle.html';
    });
  }

  function setupLogin() {
    const loginButton = document.getElementById('login-btn');
    if (!loginButton) {
      return;
    }

    loginButton.addEventListener('click', function () {
      clearError('login-error');

      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-pw').value;

      if (!email || !password) {
        showError('login-error', 'Completa todos los campos.');
        return;
      }

      const users = getUsers();
      const user = users[email];
      if (!user || user.password !== btoa(password)) {
        showError('login-error', 'Correo o contraseña incorrectos.');
        return;
      }

      localStorage.setItem(SESSION_KEY, JSON.stringify({ email: email, name: user.name }));
      window.location.href = '../bundle.html';
    });
  }

  setupToggleButtons();
  setupRegister();
  setupLogin();
})();
