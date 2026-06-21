
export default class Question {
  
  // TODO: Create constructor(quiz, container, onQuizEnd)

  constructor(quiz, container, onQuizEnd){
    this.quiz = quiz ;
    this.container = container;
    this.onQuizEnd = onQuizEnd;
    this.questionData = quiz.getCurrentQuestion();
    this.index = quiz.currentQuestionIndex

    this.question = this.decodeHtml(this.questionData.question);
    this.correctAnswer = this.decodeHtml(this.questionData.correct_answer);
    this.category = this.decodeHtml(this.questionData.category);
    this.difficulty = this.decodeHtml(this.questionData.difficulty);
    this.wrongAnswers = this.questionData.incorrect_answers.map(answer => this.decodeHtml(answer));
    this.allAnswers = this.shuffleAnswers();

    this.answered = false;
    this.timerInterval = null;
    this.timeRemaining = 15;

    this.correctSound = new Audio('Sounds/true.mp3');
    this.wrongSound = new Audio('Sounds/false.mp3');
    this.timer = new Audio('Sounds/timer.mp3');

    this.boundKeyboardHandler = this.handleKeyboardInput.bind(this);
    this.displayQuestion();

  }
  
  // TODO: Create decodeHtml(html) method
  // Use DOMParser to decode HTML entities
  decodeHtml(html){
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.documentElement.textContent;
  }
  
  // TODO: Create shuffleAnswers() 
  shuffleAnswers() {
    const array = [this.correctAnswer, ...this.wrongAnswers];
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }
  
  // TODO: Create displayQuestion() 

  displayQuestion(){
    const progress = Math.round(((this.index + 1) / this.quiz.numberOfQuestions) * 100);
    const answers = this.allAnswers.map((answer, i) => `
      <button class="answer-btn" data-answer="${answer}">
        <span class="answer-key">${i + 1}</span>
        <span class="answer-text">${answer}</span>
      </button>
    `).join('');

    this.container.innerHTML = `
        
    <div class="game-card question-card">
      
      <div class="xp-bar-container">
        <div class="xp-bar-header">
          <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
          <span class="xp-value">Question ${this.index + 1}/${this.quiz.numberOfQuestions}</span>
        </div>
        <div class="xp-bar">
          <div class="xp-bar-fill" style="width: ${progress}%"></div>
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-badge category">
          <i class="fa-solid fa-bookmark"></i>
          <span>${this.category}</span>
        </div>
        <div class="stat-badge difficulty ${this.difficulty}">
          ${
            this.difficulty === 'easy' ? '<i class="fa-solid fa-face-smile"></i>' : ''
          }
          ${
            this.difficulty === 'medium' ? '<i class="fa-solid fa-face-meh"></i>' : ''
          }
          ${
            this.difficulty === 'hard' ? '<i class="fa-solid fa-skull"></i>' : ''
          }

          <span>${this.difficulty}</span>
        </div>
        <div class="stat-badge timer" id="timerBadge">
          <i class="fa-solid fa-stopwatch"></i>
          <span class="timer-value">${this.timeRemaining}</span>s
        </div>
        <div class="stat-badge counter">
          <i class="fa-solid fa-gamepad"></i>
          <span>${this.index + 1}/${this.quiz.numberOfQuestions}</span>
        </div>
      </div>

      <h2 class="question-text">${this.question}</h2>

      <div class="answers-grid">
        ${answers}
      </div>

      <p class="keyboard-hint">
        <i class="fa-regular fa-keyboard"></i> Press 1-4 to select
      </p>

      <div class="score-panel">
        <div class="score-item">
          <div class="score-item-label">Score</div>
          <div class="score-item-value">${this.quiz.score}</div>
        </div>
      </div>
    </div>
   
    `;
    
    this.addEventListeners();
    this.startTimer();
  }
  
  // TODO: Create addEventListeners()

    addEventListeners() {
    this.container.querySelectorAll('.answer-btn').forEach(btn => {
      btn.addEventListener('click', () => this.checkAnswer(btn));
    });
    window.addEventListener('keydown', this.boundKeyboardHandler);
  }

  handleKeyboardInput(e) {
    if (['1', '2', '3', '4'].includes(e.key) && !this.answered) {
      const btn = this.container.querySelectorAll('.answer-btn')[parseInt(e.key) - 1];
      if (btn) this.checkAnswer(btn);
    }
  }
  
  // TODO: Create removeEventListeners() method
  // Remove any keyboard listeners you added

  removeEventListeners() {
    window.removeEventListener('keydown', this.boundKeyboardHandler);
  }

  
  
  // TODO: Create startTimer() 

  startTimer(){
    console.log('Timer Started');
    this.timerInterval = setInterval( () => {
      this.timeRemaining--;
      const valEl = this.container.querySelector('.timer-value');
      if (valEl) {
        valEl.textContent = this.timeRemaining
      }
      
      if (this.timeRemaining <= 5 ) {
        this.timer.play().catch(() => {});
        this.container.querySelector('#timerBadge')?.classList.add('warning');
      }
      if(this.timeRemaining <= 0 ){
        this.stopTimer();
        this.handleTimeUp();
      }
    },1000)
  }
  
  // TODO: Create stopTimer() method
  // Use clearInterval(this.timerInterval)
  stopTimer(){
    clearInterval(this.timerInterval);
    this.timer.pause();
    this.timer.currentTime = 0;
  }
  
  // TODO: Create handleTimeUp() 

  handleTimeUp(){
    this.answered = true ;
    this.removeEventListeners();
    this.highlightCorrectAnswer();
    this.disableAllButtons();

    this.wrongSound.play().catch(() => {});
    
    this.animateQuestion();
  }
  
  // TODO: Create checkAnswer(choiceElement)

  checkAnswer(choiceElement){
    if(this.answered) return ;
    this.answered = true;
    this.stopTimer();
    this.removeEventListeners();

    const selectAnswerd = choiceElement.getAttribute('data-answer');

    if(selectAnswerd.toLowerCase() === this.correctAnswer.toLowerCase()){
      choiceElement.classList.add('correct');
      this.quiz.incrementScore();
      this.correctSound.play().catch(() => {});
      this.container.querySelector('.score-item-value').textContent = this.quiz.score;
    }else {
      choiceElement.classList.add('wrong');
      this.wrongSound.play().catch(() => {});
      this.highlightCorrectAnswer();
    }

    this.disableAllButtons();
    this.animateQuestion();
  } 
  
  // TODO: Create highlightCorrectAnswer() method

  highlightCorrectAnswer(){
    this.container.querySelectorAll('.answer-btn').forEach(btn => {
      if (btn.getAttribute('data-answer').toLowerCase() === this.correctAnswer.toLowerCase()){
        btn.classList.add('correct-reveal');
      }
    })
  }
  
  // TODO: Create getNextQuestion() 

  disableAllButtons() {
    this.container.querySelectorAll('.answer-btn').forEach(btn => btn.classList.add('disabled'));
  }
  
  // TODO: Create animateQuestion(duration) 

  animateQuestion(){
    setTimeout( () => {

      const card = this.container.querySelector('.question-card');
      if (card){
        card.classList.add('exit');
      }
      setTimeout( () => {
        if(this.quiz.nextQuestion()){
          new Question(this.quiz , this.container , this.onQuizEnd);
        }else{
          this.container.innerHTML = this.quiz.endQuiz();
          this.container.querySelector('#btnPlayAgain')?.addEventListener('click', this.onQuizEnd);
        }

      }, 500)
    }, 1500)
  }
  
}
