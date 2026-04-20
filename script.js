const display = document.getElementById('display');
const hiddenDisplay = document.getElementById('hiddenDisplay');
const buttons = document.querySelectorAll('button');
const subscribeBtn = document.getElementById('subscribeBtn');
let typingInterval = null;
let isTyping = false;

const laughSound = new Audio('/sounds/laugh.mp3');
const clickSound = new Audio('/sounds/click.mp3');
const errorSound = new Audio('/sounds/error.mp3');
const typeSound = new Audio('/sounds/type.mp3');

typeSound.volume = 0.2;
clickSound.volume = 0.3;
errorSound.volume = 0.4;
laughSound.volume = 0.5;

let currentInput = '';
let resultShown = false;

// 🔊 Sound functions
function playClick() {
  const sound = clickSound.cloneNode();
  sound.play();
}

function playError() {
  const sound = errorSound.cloneNode();
  sound.play();
}

buttons.forEach(button => {
  button.addEventListener('click', () => {

    const value = button.getAttribute('data-value');
    const action = button.getAttribute('data-action');


    if (button.id !== 'subscribeBtn') {

      // stop typing
      isTyping = false;

      if (typingInterval) {
        clearInterval(typingInterval);
        typingInterval = null;
      }

      // stop sounds
      typeSound.pause();
      typeSound.currentTime = 0;

      laughSound.pause();
      laughSound.currentTime = 0;

      // hide emoji
      laughEmoji.classList.add('hidden');

      // clear display
      display.value = '0';
    }

    // 🔹 Clear
    if (action === 'clear') {
      playClick();
      currentInput = '';
      display.value = '0';
      hiddenDisplay.innerText = '';
      return;
    }

    // 🔹 Delete
    if (action === 'delete') {
      playClick();
      currentInput = currentInput.slice(0, -1);
      display.value = currentInput || '0';
      return;
    }

    if (action === "pay") {
      currentInput = '';
      display.value = 'You be wan subscribe? '
    }

    // 🔹 Calculate
    if (action === 'calculate') {

      if (
        !currentInput ||
        ['+', '-', '*', '/', '%'].includes(currentInput.slice(-1))
      ) {
        playError();

        display.classList.remove('animate-shake');
        void display.offsetWidth;
        display.classList.add('animate-shake');

        setTimeout(() => {
          display.classList.remove('animate-shake');
        }, 300);

        return;
      }

      try {
        playClick();

        const result = eval(currentInput);
        display.value = result;
        hiddenDisplay.innerText = result;

        currentInput = result.toString();
        resultShown = true;

      } catch {
        playError();
        display.value = 'Error';
        currentInput = '';
      }

      return;
    }

    // 🔹 Prevent multiple operators
    const lastChar = currentInput.slice(-1);
    if (['+', '-', '*', '/', '%'].includes(value)) {
      if (!currentInput || ['+', '-', '*', '/', '%'].includes(lastChar)) {
        playError();
        return;
      }
    }

    // 🔹 Prevent multiple dots
    if (value === '.' && currentInput.split(/[\+\-\*\/]/).pop().includes('.')) {
      playError();
      return;
    }

    // 🔹 Reset after result
    if (resultShown) {
      currentInput = '';
      resultShown = false;
    }

    // 🔹 Add input
    playClick();
    currentInput += value;
    display.value = currentInput;
  });
});

function typeText(text, element, callback) {
  element.value = '';
  let i = 0;
  isTyping = true;

  const typeSound = new Audio('/sounds/type.mp3');
  typeSound.loop = true;
  typeSound.play();

  typingInterval = setInterval(() => {

    if (!isTyping) return;

    element.value += text[i];
    i++;

    if (i === text.length) {
      clearInterval(typingInterval);
      typingInterval = null;

      typeSound.pause();
      typeSound.currentTime = 0;

      isTyping = false;

      if (callback) callback();
    }

  }, 60);
}

subscribeBtn.addEventListener('click', () => {

  //  prevent spam clicks
  if (isTyping) return;

  subscribeBtn.disabled = true;

  typeText("seriously, YOU want to pay?", display, () => {

    setTimeout(() => {
      laughEmoji.classList.remove('hidden');

      laughSound.currentTime = 0;
      laughSound.play();

      // auto reset after laugh finishes or delay
      setTimeout(() => {
        laughEmoji.classList.add('hidden');
        subscribeBtn.disabled = false;
        display.value = '0'
      }, 18500);

    }, 300);

  });

});