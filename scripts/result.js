(function () {
    const Result = {
        init() {
            const score = sessionStorage.getItem('score');
            const total = sessionStorage.getItem('total');

            if (score === null || total === null) {
                location.href = 'index.html';
                return;
            }

            document.getElementById('result-score').innerText =
                score + '/' + total;

            document.getElementById('result-link').href = 'answers.html';
        }
    }

    Result.init();
})();