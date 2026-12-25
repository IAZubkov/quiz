(function () {
    const Test = {
        progressBarElement: null,
        passButtonElement: null,
        prevButtonElement: null,
        nextButtonElement: null,
        questionTitleElement: null,
        optionsElement: null,
        quiz: null,
        currentQuestionIndex: 1,
        userResult: [],
        timer: null,
        completed: false,

        init() {
            checkUserData();

            const url = new URL(location.href);
            const testId = url.searchParams.get('id');

            if (!testId) {
                location.href = 'index.html';
                return;
            }

            const xhr = new XMLHttpRequest();

            try {
                xhr.open('GET', 'https://testologia.ru/get-quiz?id=' + testId, false);
                xhr.send();

                if (xhr.status === 200 && xhr.responseText) {
                    this.quiz = JSON.parse(xhr.responseText);
                    this.startQuiz();
                } else {
                    console.error('Ошибка загрузки теста:', xhr.status);
                }
            } catch (e) {
                console.error('Ошибка запуска теста:', e);
            }
        },

        startQuiz() {
            this.progressBarElement = document.getElementById('progress-bar');
            this.questionTitleElement = document.getElementById('title');
            this.optionsElement = document.getElementById('options');

            this.nextButtonElement = document.getElementById('next');
            this.nextButtonElement.onclick = this.move.bind(this, 'next');

            this.passButtonElement = document.getElementById('pass');
            this.passButtonElement.onclick = this.move.bind(this, 'pass');

            this.prevButtonElement = document.getElementById('prev');
            this.prevButtonElement.onclick = this.move.bind(this, 'prev');

            document.getElementById('pre-title').innerText = this.quiz.name;

            this.prepareProgressBar();
            this.showQuestion();

            const timerElement = document.getElementById('timer');
            let seconds = 59;

            timerElement.innerText = seconds;

            this.timer = setInterval(function () {
                seconds--;
                timerElement.innerText = seconds;

                if (seconds <= 0) {
                    this.complete();
                }
            }.bind(this), 1000);
        },

        prepareProgressBar() {
            this.progressBarElement.innerHTML = '';

            for (let i = 0; i < this.quiz.questions.length; i++) {
                const itemElement = document.createElement('div');
                itemElement.className = 'test-progress-bar-item ' +
                    (i === 0 ? 'active' : '');

                const itemCircleElement = document.createElement('div');
                itemCircleElement.className = 'test-progress-bar-item-circle';

                const itemTextElement = document.createElement('div');
                itemTextElement.className = 'test-progress-bar-item-text';
                itemTextElement.innerText = 'Вопрос ' + (i + 1);

                itemElement.appendChild(itemCircleElement);
                itemElement.appendChild(itemTextElement);

                this.progressBarElement.appendChild(itemElement);
            }
        },

        showQuestion() {
            const activeQuestion =
                this.quiz.questions[this.currentQuestionIndex - 1];

            this.questionTitleElement.innerHTML = '';

            const questionNumber = document.createElement('span');
            questionNumber.innerText = 'Вопрос ' + this.currentQuestionIndex + ': ';

            this.questionTitleElement.appendChild(questionNumber);
            this.questionTitleElement.appendChild(
                document.createTextNode(activeQuestion.question)
            );

            this.optionsElement.innerHTML = '';

            const that = this;

            const chosenOption = this.userResult.find(item =>
                item.questionId === activeQuestion.id
            );

            activeQuestion.answers.forEach(answer => {
                const optionElement = document.createElement('div');
                optionElement.className = 'test-question-option';

                const inputId = 'answer-' + answer.id;

                const inputElement = document.createElement('input');
                inputElement.className = 'option-answer';
                inputElement.setAttribute('id', inputId);
                inputElement.setAttribute('type', 'radio');
                inputElement.setAttribute('name', 'answer');
                inputElement.setAttribute('value', answer.id);

                if (chosenOption &&
                    chosenOption.chosenAnswerId !== null &&
                    Number(chosenOption.chosenAnswerId) === Number(answer.id)) {
                    inputElement.checked = true;
                }

                inputElement.onchange = function () {
                    that.chooseAnswer();
                };

                const labelElement = document.createElement('label');
                labelElement.setAttribute('for', inputId);
                labelElement.innerText = answer.answer;

                optionElement.appendChild(inputElement);
                optionElement.appendChild(labelElement);

                this.optionsElement.appendChild(optionElement);
            });

            const hasAnswer = !!(chosenOption &&
                chosenOption.chosenAnswerId !== null);

            this.nextButtonElement.disabled = !hasAnswer;

            this.passButtonElement.style.pointerEvents =
                hasAnswer ? 'none' : '';

            this.passButtonElement.style.opacity =
                hasAnswer ? '0.5' : '1';

            if (this.currentQuestionIndex === this.quiz.questions.length) {
                this.nextButtonElement.innerText = 'Завершить';
            } else {
                this.nextButtonElement.innerText = 'Далее';
            }

            this.prevButtonElement.disabled =
                this.currentQuestionIndex === 1;
        },

        chooseAnswer() {
            this.saveAnswer();

            this.nextButtonElement.removeAttribute('disabled');

            this.passButtonElement.style.pointerEvents = 'none';
            this.passButtonElement.style.opacity = '0.5';
        },

        saveAnswer() {
            const activeQuestion =
                this.quiz.questions[this.currentQuestionIndex - 1];

            if (!activeQuestion) {
                return;
            }

            const chosenAnswer =
                this.optionsElement.querySelector('.option-answer:checked');

            let chosenAnswerId = null;

            if (chosenAnswer) {
                chosenAnswerId = Number(chosenAnswer.value);
            }

            const existingResult = this.userResult.find(item =>
                item.questionId === activeQuestion.id
            );

            if (existingResult) {
                existingResult.chosenAnswerId = chosenAnswerId;
            } else {
                this.userResult.push({
                    questionId: activeQuestion.id,
                    chosenAnswerId: chosenAnswerId
                });
            }
        },

        move(action) {
            if (this.completed) {
                return;
            }

            if (action === 'pass' &&
                this.optionsElement.querySelector('.option-answer:checked')) {
                return;
            }

            if (action === 'prev' && this.currentQuestionIndex === 1) {
                return;
            }

            if (action === 'next' && this.nextButtonElement.disabled) {
                return;
            }

            this.saveAnswer();

            if (action === 'next' || action === 'pass') {
                this.currentQuestionIndex++;
            } else {
                this.currentQuestionIndex--;
            }

            if (this.currentQuestionIndex > this.quiz.questions.length) {
                this.complete();
                return;
            }

            Array.from(this.progressBarElement.children).forEach((item, index) => {
                const currentItemIndex = index + 1;

                item.classList.remove('complete');
                item.classList.remove('active');

                if (currentItemIndex === this.currentQuestionIndex) {
                    item.classList.add('active');
                } else if (currentItemIndex < this.currentQuestionIndex) {
                    item.classList.add('complete');
                }
            });

            this.showQuestion();
        },

        complete() {
            if (this.completed) {
                return;
            }

            this.completed = true;

            clearInterval(this.timer);

            this.saveAnswer();

            const url = new URL(location.href);
            const id = url.searchParams.get('id');
            const name = url.searchParams.get('name');
            const lastName = url.searchParams.get('lastName');
            const email = url.searchParams.get('email');

            const xhr = new XMLHttpRequest();

            try {
                xhr.open('POST', 'https://testologia.ru/pass-quiz?id=' + id, false);

                xhr.setRequestHeader(
                    'Content-Type',
                    'application/json;charset=UTF-8'
                );

                xhr.send(JSON.stringify({
                    name: name,
                    lastName: lastName,
                    email: email,
                    results: this.userResult
                }));

                if (xhr.status === 200 && xhr.responseText) {
                    const result = JSON.parse(xhr.responseText);

                    sessionStorage.setItem('quizId', id);
                    sessionStorage.setItem('name', name);
                    sessionStorage.setItem('lastName', lastName);
                    sessionStorage.setItem('email', email);

                    sessionStorage.setItem(
                        'userResult',
                        JSON.stringify(this.userResult)
                    );

                    sessionStorage.setItem('score', result.score);
                    sessionStorage.setItem('total', result.total);

                    location.href = 'result.html';
                } else {
                    console.error('Ошибка отправки результатов:', xhr.status);
                }
            } catch (e) {
                console.error('Ошибка завершения теста:', e);
            }
        }
    }

    Test.init();
})();