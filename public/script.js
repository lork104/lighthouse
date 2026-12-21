const authForm = document.getElementById('authForm');
const loginInput = document.getElementById('loginInput');
const passwordInput = document.getElementById('passwordInput');
const rememberMe = document.getElementById('rememberMe');
const togglePassword = document.getElementById('togglePassword');
const eyeIcon = document.getElementById('eyeIcon');
const signUpBtn = document.getElementById('signUpBtn');
const signUpLink = document.getElementById('signUpLink');
const googleBtn = document.getElementById('googleBtn');
const forgotPasswordLink = document.getElementById('forgotPasswordLink');
const statusMessage = document.getElementById('statusMessage');

const STORAGE_USERS_KEY = 'lighthouse_users';
const STORAGE_REMEMBER_KEY = 'lighthouse_remember_login';

const savedLogin = localStorage.getItem(STORAGE_REMEMBER_KEY);
if (savedLogin) {
  loginInput.value = savedLogin;
  rememberMe.checked = true;
}

// Показати / сховати пароль
togglePassword.addEventListener('click', () => {
  const isPassword = passwordInput.type === 'password';
  passwordInput.type = isPassword ? 'text' : 'password';
  togglePassword.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');

  eyeIcon.innerHTML = isPassword
    ? `<path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46A11.804 11.804 0 0 0 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78 3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z" fill="#4D4D4D"/>`
    : `<path d="M12 5C7 5 2.73 8.11 1 12.5C2.73 16.89 7 20 12 20C17 20 21.27 16.89 23 12.5C21.27 8.11 17 5 12 5ZM12 17.5C9.24 17.5 7 15.26 7 12.5C7 9.74 9.24 7.5 12 7.5C14.76 7.5 17 9.74 17 12.5C17 15.26 14.76 17.5 12 17.5ZM12 9.5C10.34 9.5 9 10.84 9 12.5C9 14.16 10.34 15.5 12 15.5C13.66 15.5 15 14.16 15 12.5C15 10.84 13.66 9.5 12 9.5Z" fill="#4D4D4D"/>`;
});

function showStatus(text, type) {
  statusMessage.textContent = text;
  statusMessage.className = `status-message is-${type}`;
}

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_USERS_KEY)) || [];
  } catch {
    return [];
  }
}

function validateFields() {
  const login = loginInput.value.trim();
  const password = passwordInput.value;

  if (!login || !password) {
    showStatus('Please enter both login and password.', 'error');
    return null;
  }

  if (password.length < 4) {
    showStatus('Password must be at least 4 characters long.', 'error');
    return null;
  }

  return { login, password };
}

// Вхід (Sign in)
authForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const credentials = validateFields();
  if (!credentials) return;

  const users = getUsers();
  const foundUser = users.find(
    (u) => u.login === credentials.login && u.password === credentials.password
  );

  if (!foundUser) {
    showStatus('Invalid login or password. Try clicking "Sign up" first.', 'error');
    return;
  }

  if (rememberMe.checked) {
    localStorage.setItem(STORAGE_REMEMBER_KEY, credentials.login);
  } else {
    localStorage.removeItem(STORAGE_REMEMBER_KEY);
  }

  showStatus(`Welcome back, ${credentials.login}!`, 'success');
});

// Реєстрація (Sign up)
function handleSignUp(event) {
  event.preventDefault();
  const credentials = validateFields();
  if (!credentials) return;

  const users = getUsers();
  const exists = users.some((u) => u.login === credentials.login);

  if (exists) {
    showStatus('This user already exists. Please sign in.', 'error');
    return;
  }

  users.push(credentials);
  localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
  showStatus(`Account "${credentials.login}" created! Now you can Sign in.`, 'success');
}

signUpBtn.addEventListener('click', handleSignUp);
signUpLink.addEventListener('click', handleSignUp);

googleBtn.addEventListener('click', () => {
  showStatus('Google Sign-In requires OAuth backend configuration.', 'error');
});

forgotPasswordLink.addEventListener('click', (event) => {
  event.preventDefault();
  showStatus('Password recovery is not connected yet.', 'error');
});