
(function () {
    const Form = {
        agreeElement: null,
        processElement: null,
        fields: [
            {
                name: 'name',
                id: 'name',
                element: null,
                regex: /^[А-ЯЁ][а-яё]+$/,
                valid: false,
            },
            {
                name: 'lastName',
                id: 'last-name',
                element: null,
                regex: /^[А-ЯЁ][а-яё]+$/,
                valid: false,
            },
            {
                name: 'email',
                id: 'email',
                element: null,
                regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                valid: false,
            },
        ],

        init() {
            this.processElement = document.getElementById('process');
            this.agreeElement = document.getElementById('agree');

            this.fields.forEach(item => {
                item.element = document.getElementById(item.id);

                item.element.oninput = () => {
                    this.validateField(item);
                    this.validateForm();
                };
            });

            this.processElement.onclick = () => {
                this.processForm();
            };

            this.agreeElement.onchange = () => {
                this.validateForm();
            };

            this.validateForm();
        },

        validateField(field) {
            field.valid = field.regex.test(
                field.element.value.trim()
            );
        },

        validateForm() {
            this.fields.forEach(item => {
                this.validateField(item);
            });

            const validForm = this.fields.every(item => item.valid);
            const isValid = this.agreeElement.checked && validForm;

            this.processElement.disabled = !isValid;

            return isValid;
        },

        processForm() {
            if (this.validateForm()) {
                const params = new URLSearchParams();

                this.fields.forEach(item => {
                    params.set(item.name, item.element.value.trim());
                });

                location.href = 'choice.html?' + params.toString();
            }
        }
    };

    Form.init();
})();
