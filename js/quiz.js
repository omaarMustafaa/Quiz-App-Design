
export default class Quiz {
  
    // TODO: Create constructor
    // Initialize all properties mentioned above
  
  constructor(playerName , category , difficulty ,numberOfQuestions){
    this.playerName = playerName;
    this.category = category;
    this.difficulty = difficulty;
    this.numberOfQuestions = numberOfQuestions;
    this.score = 0 ;
    this.questions = [];
    this.currentQuestionIndex = 0;
  }
  
  // TODO: Create async getQuestions() 
  
  
  // TODO: Create buildApiUrl() method
  // Use URLSearchParams to build query string
  // Example result: "https://opentdb.com/api.php?amount=10&difficulty=easy"
  buildApiUrl() {
    // https://opentdb.com/api.php?amount=10&difficulty=medium&type=multiple&category=21
    const baseUrl = `https://opentdb.com/api.php`;
    


    const parametarUrl = new URLSearchParams({
      amount : this.numberOfQuestions,
      difficulty : this.difficulty,

    });

    if (this.category) {
      parametarUrl.append('category' , this.category)
    }
    return `${baseUrl}?${parametarUrl.toString()}`
  }
  
  async getQuestions() {
    const url =  this.buildApiUrl()
    console.log(url);

    try{

      const response = await fetch(url) ;
      if (!response.ok) throw new Error(`HTTP Error! Status: ${response.status}`);

      const data = await response.json();
      console.log(data);
      

      this.questions = data.results;
      return this.questions;

    }catch(err){
      console.log(err);

      
      if (err.message.includes('fetch')) {
        throw new Error(`feld to fetch data ${err}`);
      }
      throw err;

    }
  }
  
  // TODO: Create incrementScore() method
  
  incrementScore(){
    this.score++
  }
  // TODO: Create getCurrentQuestion() 
  
  getCurrentQuestion(){
    if (this.currentQuestionIndex < 0 || this.currentQuestionIndex >= this.questions.length){
      return null;
    }
    return this.questions[this.currentQuestionIndex]
  }

  // TODO: Create nextQuestion() 
  nextQuestion(){
    this.currentQuestionIndex++;
    return !this.isComplete();
  }

  
  // TODO: Create isComplete() method
  isComplete(){
    return this.currentQuestionIndex >= this.questions.length;
  }
  
  // TODO: Create getScorePercentage() 
  
  getScorePercentage(){
    if(this.numberOfQuestions === 0){
      return 0
    }
    return Math.round((this.score / this.numberOfQuestions) * 100);
  }
  
  // TODO: Create saveHighScore() 
  
  saveHighScore() {
    const scores = this.getHighScores();
    scores.push({
      name: this.playerName,
      score: this.score,
      total: this.numberOfQuestions,
      percentage: this.getScorePercentage(),
      difficulty: this.difficulty,
      date: new Date().toLocaleDateString()
    });
    scores.sort((a, b) => b.percentage - a.percentage);
    localStorage.setItem('quizHighScores', JSON.stringify(scores.slice(0, 10)));
  }
  // TODO: Create getHighScores() 
  
  getHighScores() {
    try {
      const scores = localStorage.getItem('quizHighScores');
      return scores ? JSON.parse(scores) : [];
    } catch {
      return [];
    }
  }

  // TODO: Create isHighScore() 
  isHighScore(){
    const currentPercentage = this.getScorePercentage();
    const scores = this.getHighScores();
    if (scores.length < 10) {
      return true;
    }
    return currentPercentage > scores[scores.length - 1].percentage;
  }
  
  // TODO: Create endQuiz()
  endQuiz() {
    this.endQuizSound = new Audio('Sounds/endQuiz.mp3');
    this.endQuizSound.play().catch(() => {});
    const percentage = this.getScorePercentage();
    if (this.isHighScore()) this.saveHighScore();

    const leaderboardScores = this.getHighScores();
    const ranks = ['gold', 'silver', 'bronze'];
    const leaderboardHTML = leaderboardScores.map((item, index) => `
      <li class="leaderboard-item ${ranks[index] || ''}">
        <span class="leaderboard-rank">#${index + 1}</span>
        <span class="leaderboard-name">${item.name}</span>
        <span class="leaderboard-score">${item.percentage}%</span>
      </li>
    `).join('');

    const recordBadgeHTML = this.isHighScore() ? `<div class="new-record-badge"><i class="fa-solid fa-star"></i> New High Score!</div>` : '';

    return `
      <div class="game-card results-card animate-fade-in">
        <h2 class="results-title">Quiz Complete!</h2>
        <p class="results-score-display">${this.score}/${this.numberOfQuestions}</p>
        <p class="results-percentage">${percentage}% Accuracy</p>
        ${recordBadgeHTML}
        <div class="leaderboard">
          <h4 class="leaderboard-title"><i class="fa-solid fa-trophy"></i> Leaderboard</h4>
          <ul class="leaderboard-list">${leaderboardHTML}</ul>
        </div>
        <div class="action-buttons">
          <button class="btn-restart" id="btnPlayAgain"><i class="fa-solid fa-rotate-right"></i> Play Again</button>
        </div>
      </div>
    `;
  }
  
}
