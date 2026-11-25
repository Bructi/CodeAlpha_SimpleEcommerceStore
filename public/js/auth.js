document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);
  }
});

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  try {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: { email, password }
    });

    setToken(data.token);
    setUser(data.user);
    showToast('Login successful!');

    setTimeout(() => {
      window.location.href = '/';
    }, 1000);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  try {
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: { name, email, password }
    });

    setToken(data.token);
    setUser(data.user);
    showToast('Registration successful! Welcome to ShopAlpha.');

    setTimeout(() => {
      window.location.href = '/';
    }, 1000);
  } catch (err) {
    showToast(err.message, 'error');
  }
}
