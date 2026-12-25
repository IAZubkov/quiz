(function () {
    const Answers = {
        quiz: null,
        rightAnswers: null,
        userResult: [],

        init() {
            const quizId = sessionStorage.getItem('quizId');
            const userResult = sessionStorage.getItem('userResult');

            if (!quizId || !userResult) {
                location.href = 'index.html';
                return;
            }

            this.userResult = JSON.parse(userResult);

            const xhr = new XMLHttpRequest();
            xhr.open('GET', 'https://testologia.ru/get-quiz?id=' + quizId, false);
            xhr.send();

            if (xhr.status === 200 && xhr.responseText) {
                try {
                    this.quiz = JSON.parse(xhr.responseText);
                } catch (e) {
                    location.href = 'index.html';
                    return;
                }

                this.getRightAnswers(quizId);
            } else {
                location.href = 'index.html';
            }
        },

        getRightAnswers(quizId) {
            const xhr = new XMLHttpRequest();
            xhr.open('GET', 'https://testologia.ru/get-quiz-right?id=' + quizId, false);
            xhr.send();

            if (xhr.status === 200 && xhr.responseText) {
                try {
                    this.rightAnswers = JSON.parse(xhr.responseText);
                } catch (e) {
                    location.href = 'index.html';
                    return;
                }

                this.showAnswers();
            } else {
                location.href = 'index.html';
            }
        },

        showAnswers() {
            document.getElementById('pre-title').innerText = this.quiz.name;

            const name = sessionStorage.getItem('name');
            const lastName = sessionStorage.getItem('lastName');
            const email = sessionStorage.getItem('email');
            const score = sessionStorage.getItem('score');
            const total = sessionStorage.getItem('total');

            const resultUrl = 'result.html?score=' + score + '&total=' + total;

            document.getElementById('back-to-result').href = resultUrl;
            document.getElementById('result-breadcrumb').href = resultUrl;

            document.getElementById('user-info').innerText =
                name + ' ' + lastName + ', ' + email;

            const questionsElement = document.getElementById('questions');
            questionsElement.innerHTML = '';

            this.quiz.questions.forEach((question, index) => {
                const questionElement = document.createElement('div');
                questionElement.className = 'answers-question';

                const titleElement = document.createElement('div');
                titleElement.className = 'test-question-title';

                const numberElement = document.createElement('span');
                numberElement.innerText = 'Вопрос ' + (index + 1) + ': ';

                titleElement.appendChild(numberElement);
                titleElement.appendChild(
                    document.createTextNode(question.question)
                );

                const optionsElement = document.createElement('div');
                optionsElement.className = 'test-question-options';

                const userAnswer = this.userResult.find(item => {
                    return item.questionId === question.id;
                });

                question.answers.forEach(answer => {
                    const optionElement = document.createElement('div');
                    optionElement.className = 'test-question-option';

                    if (this.rightAnswers.includes(answer.id)) {
                        optionElement.classList.add('correct');
                    } else if (userAnswer && userAnswer.chosenAnswerId === answer.id) {
                        optionElement.classList.add('incorrect');
                    }

                    const circleElement = document.createElement('span');
                    circleElement.className = 'answer-circle';

                    const textElement = document.createElement('span');
                    textElement.innerText = answer.answer;

                    optionElement.appendChild(circleElement);
                    optionElement.appendChild(textElement);
                    optionsElement.appendChild(optionElement);
                });

                questionElement.appendChild(titleElement);
                questionElement.appendChild(optionsElement);
                questionsElement.appendChild(questionElement);
            });
        }
    }

    Answers.init();
})();