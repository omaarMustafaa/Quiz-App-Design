

import Quiz from './quiz.js';
import Question from './question.js';


const quizOptionsForm = document.getElementById('quizOptions');
const playerNameInput = document.getElementById('playerName');
const questionsNumberInput = document.getElementById('questionsNumber');
const startQuizBtn = document.getElementById('startQuiz');
const questionsContainer = document.querySelector('.questions-container');
const formError = document.getElementById('form-error')

let currentQuiz = null;
let isErrorShown = false;

function getCustomSelectValue(selectSelector){
    const selectElement = document.querySelector(selectSelector);
    if(!selectElement){
        return ``;
    }
    
    const selectedOption = selectElement.querySelector('.custom-select-option .selected');
    if (selectedOption && selectedOption.dataset.value){
        return selectedOption.dataset.value;
    }

    const hiddenInput = selectElement.querySelector('input[type="hidden"]') || selectElement.parentElement.querySelector('input[type="hidden"]');
    if (hiddenInput && hiddenInput.value) {
        return hiddenInput.value;
    }

    if (selectElement.dataset && selectElement.dataset.value) {
        return selectElement.dataset.value;
    }

    return '';

}

function showLoading(){
    questionsContainer.innerHTML = `
    <div class="loading-overlay">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading Questions...</p>
    </div>
    `;
}

function hideLoading(){
    const loading = document.querySelector('.loading-overlay');
    if (loading){
        loading.remove();
    }
}
function showError(message){
  isErrorShown = true;
    questionsContainer.innerHTML = `
    
    <div class="game-card error-card">
      <div class="error-icon">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <h3 class="error-title">Oops! Something went wrong</h3>
      <p class="error-message">Failed to ${message}. Please try again.</p>
      <button class="btn-play retry-btn" id="retryBtn">
        <i class="fa-solid fa-rotate-right"></i> Try Again
      </button>
    </div>
   
    `;

    document.getElementById('retryBtn').addEventListener('click', resetToStart);

    

}

questionsNumberInput.addEventListener('input', validateForm);

function validateForm() {
    const value = questionsNumberInput.value.trim();

    if (value === '') {
        formError.classList.remove('form-error-display');
        return {
            isValid: false,
            error: 'Please enter the number of questions.'
        };
    }

    const num = parseInt(value, 10);

    if (num < 1 || num > 50) {
        formError.classList.remove('form-error-display');

        return {
            isValid: false,
            error: 'Number of questions must be between 1 and 50.'
        };
    }

    formError.classList.add('form-error-display');

    return {
        isValid: true,
        error: null
    };
}


function resetToStart() {
  isErrorShown = false;
  questionsContainer.innerHTML = '';
  quizOptionsForm.reset();
  quizOptionsForm.classList.remove('hidden');
  questionsNumberInput.value = '10';
  currentQuiz = null;
}



async function startQuiz() {
  const validation = validateForm();
  if (!validation.isValid) return;
  
  const playerName = playerNameInput.value.trim() || 'Player';
  
  let category = '';
  const allSelects = document.querySelectorAll('.custom-select');
  
  allSelects.forEach(select => {

    if (select.querySelector('.custom-select-option[data-value="18"]') || select.id === 'categoryMenu') {
      const activeOpt = select.querySelector('.custom-select-option.selected');
      if (activeOpt) {
        category = activeOpt.dataset.value || '';
      }
    }
  });

  if (!category) {
    category = getCustomSelectValue('#categoryMenu') || getCustomSelectValue('.custom-select:first-of-type');
  }

  let difficulty = '';
  allSelects.forEach(select => {
    if (select.querySelector('.custom-select-option[data-value="easy"]') || select.id === 'difficultyOptions' || select.id === 'difficultySelect') {
      const activeOpt = select.querySelector('.custom-select-option.selected');
      if (activeOpt) {
        difficulty = activeOpt.dataset.value || 'easy';
      }
    }
  });
  
  if (!difficulty) {
    difficulty = getCustomSelectValue('#difficultyOptions') || getCustomSelectValue('#difficultySelect') || 'easy';
  }

  const numberOfQuestions = parseInt(questionsNumberInput.value, 10) || 10;
  
  currentQuiz = new Quiz(playerName, category, difficulty, numberOfQuestions);
  
  quizOptionsForm.classList.add('hidden');
  showLoading();
  
  try {
    await currentQuiz.getQuestions();
    hideLoading();
    
    new Question(currentQuiz, questionsContainer, resetToStart );
    
  } catch (error) {
    hideLoading();
    showError(error.message || 'Failed to load questions. Please try again.');
  }
}

startQuizBtn.addEventListener('click', startQuiz);

document.addEventListener('keyup', (e) => {
  
  // Enter to restart A Game When is Error massagee
  if (e.key === 'Enter' && isErrorShown) {
    resetToStart();
    return;
  }
  
  // Enter to Play Again
  const btnPlayAgain = document.getElementById('btnPlayAgain');
  if (btnPlayAgain){
    if(e.key === 'Enter'){
      btnPlayAgain.click();
    }
    return;
  }
  
  // Enter To Start A Game
  if (e.key === 'Enter' && !quizOptionsForm.classList.contains('hidden')) {
    startQuiz();
    return;
  }

  
  
});




