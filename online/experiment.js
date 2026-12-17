/* 
Created by Teodora Vekony (vekteo@gmail.com)
Modified: Diploma intro (SPbU), grouped survey, stats + encouraging feedback, VK link, Google Sheets auto-save
*/

/*************** VARIABLES ***************/

const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzwI3bOSGyPWqgS_CGZAVEA9uQT97A7aOFCnEyRSyjdGBMRSJff4I5cs9WC7npD_wiZbQ/exec";

let timeline = [];
const rules = ["color_rule", "shape_rule", "number_rule", "color_rule", "shape_rule", "number_rule", "color_rule"];
let actualRule = rules[0];
let numberOfCorrectResponses = 0;
let counter = 0;
let targetImages = [];
let totalErrors = 0;
let appliedRules = [];
let dataAlreadySent = false;
const subjectId = jsPsych.randomization.randomID(15);

/*************** DEVICE CHECK (ТОЛЬКО ПК) ***************/

const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 800;

const mobileBlockScreen = {
    type: "html-keyboard-response",
    stimulus: `
        <div style="max-width: 600px; margin: auto; text-align: center; font-family: sans-serif;">
            <h2 style="color: #c0392b;">Доступ с мобильных устройств ограничен</h2>
            <p style="font-size: 18px; line-height: 1.5;">Пожалуйста, откройте эту ссылку с <strong>персонального компьютера или ноутбука</strong>.</p>
            <p style="color: #555;">Прохождение теста на телефоне или планшете невозможно из-за требований к точности регистрации времени реакции.</p>
        </div>
    `,
    choices: jsPsych.NO_KEYS
};

/*************** WELCOME SCREEN ***************/

const welcomeIntro = {
    type: "html-button-response",
    stimulus: `
        <div style="max-width: 680px; margin: auto; text-align: left; font-family: sans-serif; line-height: 1.6;">
            <h2 style="text-align: center; color: #2c3e50;">Здравствуйте!</h2>
            <p>Меня зовут <strong>Терещенко Наталия Павловна</strong>, я студентка 5 курса факультета психологии <strong>СПбГУ</strong>. Я провожу эмпирическое исследование для своей дипломной работы, посвящённой <strong>нейросетевому моделированию психофизиологических процессов</strong>, и буду очень признательна за ваше участие!</p>
            <p><strong>Как устроено исследование:</strong></p>
            <ul>
                <li>Сначала я попрошу вас заполнить короткую анкету (8 вопросов).</li>
                <li>Затем вам предстоит выполнить классическую когнитивную задачу на сортировку карточек.</li>
                <li>Всё прохождение займёт около <strong>5–7 минут</strong>.</li>
            </ul>
            <div style="background: #fff8e7; border-left: 4px solid #f39c12; padding: 10px 15px; margin: 12px 0; border-radius: 4px; font-size: 14px;">
                <strong>Важное условие:</strong> прохождение возможно <strong>только с персонального компьютера или ноутбука</strong> (на смартфонах и планшетах тест недоступен из-за требований к точности фиксации времени реакции).
            </div>
            <div style="background: #eef5fc; border-left: 4px solid #3498db; padding: 12px 16px; margin: 12px 0; border-radius: 4px;">
                <strong>Бонус для участников:</strong> сразу после завершения задания вы получите <strong>персональную обратную связь</strong> о ваших сильных сторонах и стиле принятия решений в этом тесте.
            </div>
            <p style="font-size: 13px; color: #555;">Участие полностью анонимно: все данные используются исключительно в обобщённом научном виде.</p>
        </div>
    `,
    choices: ["Начать участие"],
    button_html: '<button class="jspsych-btn" style="background-color: #2980b9; color: white; font-size: 16px; padding: 10px 24px; border: none; border-radius: 6px; cursor: pointer; margin-top: 10px; margin-bottom: 35px;">%choice%</button>',
    data: { test_part: "welcome_intro" }
};

/*************** SURVEY (ЧАСТЬ 1) ***************/

const surveyBio = {
    type: "survey-html-form",
    preamble: "<h3>Общие сведения</h3><p>Пожалуйста, укажите ваши биографические данные:</p>",
    html: `
        <div style="text-align: left; max-width: 550px; margin: auto; font-size: 16px; line-height: 1.6;">
            <p>
                <label><strong>Укажите ваш возраст (полных лет):</strong><br>
                <input name="age" type="number" min="14" max="99" required style="padding: 6px; font-size: 16px; width: 100px; margin-top: 5px;"></label>
            </p>
            <p>
                <strong>Укажите ваш пол:</strong><br>
                <label style="margin-right: 20px;"><input type="radio" name="gender" value="Мужской" required> Мужской</label>
                <label><input type="radio" name="gender" value="Женский" required> Женский</label>
            </p>
        </div>
    `,
    button_label: "Далее",
    data: { test_part: "survey_bio" }
};
/*************** SURVEY (ЧАСТЬ 2) ***************/

const surveyTherapy = {
    type: "survey-html-form",
    preamble: "<h3>Опыт психотерапии и текущее состояние</h3><p>Ответьте, пожалуйста, на несколько вопросов о вашем опыте:</p>",
    html: `
        <div style="text-align: left; max-width: 680px; margin: auto; font-size: 15px; line-height: 1.5;">
            <p>
                <label><strong>Был ли у вас опыт терапии? Если был, то в каком направлении психотерапии ваш опыт был самым длительным?</strong> <span style="color:#666;">(Если опыта не было, напишите «Нет»)</span><br>
                <input name="therapy_approach" type="text" required style="padding: 6px; font-size: 15px; width: 100%; margin-top: 5px; box-sizing: border-box;"></label>
            </p>
            <p>
                <strong>Сколько примерно сессий вы прошли в указанном подходе?</strong><br>
                <label style="margin-right: 12px;"><input type="radio" name="sessions_count" value="0" required> 0</label>
                <label style="margin-right: 12px;"><input type="radio" name="sessions_count" value="1-5"> 1–5</label>
                <label style="margin-right: 12px;"><input type="radio" name="sessions_count" value="6-10"> 6–10</label>
                <label style="margin-right: 12px;"><input type="radio" name="sessions_count" value="11-20"> 11–20</label>
                <label style="margin-right: 12px;"><input type="radio" name="sessions_count" value="21-50"> 21–50</label>
                <label><input type="radio" name="sessions_count" value="50+"> 50+</label>
            </p>
            <p>
                <strong>Насколько в целом вы удовлетворены результатом вашей терапии (в том направлении, которое указали выше)?</strong><br>
                <span style="font-size: 13px; color: #555;">(0 — совершенно не удовлетворен, 10 — полностью удовлетворен; если опыта не было, выберите 0)</span><br>
                <div style="margin-top: 5px;">
                    ${[0,1,2,3,4,5,6,7,8,9,10].map(n => `<label style="margin-right: 10px;"><input type="radio" name="therapy_satisfaction" value="${n}" required> ${n}</label>`).join('')}
                </div>
            </p>
            <p>
                <strong>Насколько вам стало лучше в той проблеме (запросе), с которой вы пришли в терапию?</strong><br>
                <span style="font-size: 13px; color: #555;">(0 — проблема осталась абсолютно нерешенной / стало хуже, 10 — проблема полностью решена; если опыта не было, выберите 0)</span><br>
                <div style="margin-top: 5px;">
                    ${[0,1,2,3,4,5,6,7,8,9,10].map(n => `<label style="margin-right: 10px;"><input type="radio" name="problem_improvement" value="${n}" required> ${n}</label>`).join('')}
                </div>
            </p>
            <p>
                <strong>Как часто за последние 2 недели вы испытывали сильную тревогу, напряжение или беспокойство?</strong><br>
                <label style="display: block; margin-top: 4px;"><input type="radio" name="anxiety_2weeks" value="Ни разу / почти никогда" required> Ни разу / почти никогда</label>
                <label style="display: block;"><input type="radio" name="anxiety_2weeks" value="Редко"> Редко</label>
                <label style="display: block;"><input type="radio" name="anxiety_2weeks" value="Иногда"> Иногда</label>
                <label style="display: block;"><input type="radio" name="anxiety_2weeks" value="Часто / почти каждый день"> Часто / почти каждый день</label>
            </p>

                    <p>
                <label><strong>Был ли у вас официально установленный врачом (психиатром или психотерапевтом) диагноз на момент начала терапии или в течение жизни?</strong> <span style="color:#666;">(Если диагноза не было, напишите «Нет»; если был — укажите какой)</span><br>
                <input name="official_diagnosis" type="text" required style="padding: 6px; font-size: 15px; width: 100%; margin-top: 5px; box-sizing: border-box;"></label>
            </p>

        </div>
    `,
    button_label: "Перейти к инструкции",
    data: { test_part: "survey_therapy" }
};

/*************** TIMELINE ELEMENTS ***************/

const instructions = {
    type: "instructions",
    pages: [
        `<p>${language.instruction.fourCards}</p><p>${language.instruction.newCard}</p><p>${language.instruction.clickCard}</p><br><img src="../static/images/instruction.png" style="width: 500px"/></p><p style="color: #f6f6f8">Placeholder</p>`,
        `<p>${language.instruction.rule}</p><p>${language.instruction2.ruleChange}</p><p>${language.instruction2.ruleChange2}</p><br><img src="../static/images/instruction.png" style="width: 500px"/><p>${language.instruction2.clickNext}</p>`,
    ],
    show_clickable_nav: true,
    data: {test_part: "instruction"},
    button_label_next: language.button.next,
    button_label_previous: language.button.previous
};

function sendDataToGoogleSheets() {
    if (dataAlreadySent) return;
    dataAlreadySent = true;
    const allRows = jsPsych.data.get().values();
    fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ rows: allRows })
    }).catch(function(err) { console.error(err); });
}
const endTask = {
    type: "html-button-response",
    on_start: function() {
        const lastTrial = jsPsych.data.get().last(1).values()[0];
        if (lastTrial) {
            statCalculation(lastTrial);
        }
        sendDataToGoogleSheets();
    },
    stimulus: function() {
        const trials = jsPsych.data.get().filter({is_trial: true});
        const totalTrials = trials.count();
        const correctTrials = trials.filter({correct: true}).count();
        const errorsCount = totalTrials - correctTrials;
        const accuracy = totalTrials > 0 ? Math.round((correctTrials / totalTrials) * 100) : 0;
        const meanRT = totalTrials > 0 ? Math.round(trials.select('rt').mean()) : 0;
        const categoriesDone = counter > 6 ? 6 : counter;
        const vkProfileUrl = "https://vk.ru" + "/" + "nptereshchenko";

        let strengths = [];

        if (categoriesDone >= 4) {
            strengths.push(`<strong>Отличная когнитивная гибкость:</strong> вы успешно освоили ${categoriesDone} из 6 скрытых правил и быстро перестраивали стратегию при их смене.`);
        } else if (categoriesDone >= 2) {
            strengths.push(`<strong>Уверенная адаптация:</strong> вы успешно раскрыли ${categoriesDone} скрытых правила в условиях постоянной неопределённости.`);
        }

        if (accuracy >= 70) {
            strengths.push(`<strong>Высокая точность (${accuracy}%):</strong> вы очень внимательно отслеживали подсказки системы и принимали взвешенные решения.`);
        }

        if (meanRT > 350 && meanRT <= 1200) {
            strengths.push(`<strong>Высокая скорость реакции (${meanRT} мс):</strong> вы принимали решения заметно быстрее среднего темпа.`);
        } else if (meanRT > 1200 && meanRT <= 2200) {
            strengths.push(`<strong>Сбалансированный и вдумчивый темп (${meanRT} мс):</strong> вы уделяли оптимальное время проверке каждой гипотезы.`);
        }

        let commentBlock = "";

        if (strengths.length > 0) {
            commentBlock = `
                <div style="background: #f4f8f4; border-left: 4px solid #27ae60; padding: 12px 18px; border-radius: 6px; margin: 14px 0;">
                    <p style="margin-top: 0; font-size: 16px; color: #1e8449;"><strong>Ваши сильные стороны в этом задании:</strong></p>
                    <ul style="margin-bottom: 0; padding-left: 20px;">
                        ${strengths.map(item => `<li style="margin-bottom: 6px;">${item}</li>`).join('')}
                    </ul>
                </div>
            `;
        } else {
            commentBlock = `
                <div style="background: #f4f6f9; border-left: 4px solid #3498db; padding: 12px 18px; border-radius: 6px; margin: 14px 0;">
                    <p style="margin: 0; font-size: 15px; color: #2c3e50;">
                        <strong>Вы большой молодец, что прошли это испытание до конца!</strong><br>
                        Висконсинский тест устроен так, что правила в нём меняются внезапно и без предупреждения — это непростая нагрузка для внимания и рабочей памяти. Ваша настойчивость и прохождение всех 64 карточек дали очень ценные данные для моей дипломной работы.
                    </p>
                </div>
            `;
        }

        return `
            <div style="max-width: 660px; margin: auto; text-align: left; font-family: sans-serif; line-height: 1.55;">
                <h2 style="text-align: center; color: #2c3e50;">Исследование завершено!</h2>
                <p>Большое спасибо за ваше время, участие и помощь в подготовке моей дипломной работы!</p>
                <div style="background: #f4f6f9; padding: 12px 18px; border-radius: 8px; margin: 12px 0;">
                    <p style="margin: 4px 0;"><strong>Точность ответов:</strong> ${accuracy}% (${correctTrials} из ${totalTrials}, ошибок: ${errorsCount})</p>
                    <p style="margin: 4px 0;"><strong>Освоено категорий (правил):</strong> ${categoriesDone} из 6</p>
                    <p style="margin: 4px 0;"><strong>Среднее время реакции:</strong> ${meanRT} мс (${(meanRT / 1000).toFixed(2)} сек)</p>
                </div>
                ${commentBlock}
                <div style="background: #f8f9fa; border: 1px solid #e1e4e8; padding: 10px 16px; border-radius: 6px; margin: 14px 0; text-align: center;">
                    <p style="margin: 0 0 8px 0; font-size: 14px; color: #333;">Если у вас возникли вопросы по поводу пройденного исследования или вы хотите связаться со мной:</p>
                    <a href="${vkProfileUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background-color: #0077ff; color: white; text-decoration: none; font-weight: bold; padding: 8px 18px; border-radius: 6px; font-size: 14px;">Написать ВКонтакте</a>
                </div>
                <p style="font-size: 12px; color: #666; margin-top: 8px; text-align: center;"><em>Примечание: эта обратная связь носит ознакомительный характер и не является медицинской или психологической диагностикой. Нажмите зелёную кнопку ниже, чтобы завершить сессию.</em></p>
            </div>
        `;
    },
    choices: ["✔ Завершить исследование"],
    button_html: '<button class="jspsych-btn" style="background-color: #27ae60; color: white; font-size: 18px; font-weight: bold; padding: 12px 30px; border: none; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0,0,0,0.1); margin-top: 8px; margin-bottom: 35px;">%choice%</button>',
    data: {test_part: "end"}
};

const finalThankYou = {
    type: "html-keyboard-response",
    stimulus: `
        <div style="max-width: 600px; margin: auto; text-align: center; font-family: sans-serif; line-height: 1.6;">
            <h2 style="color: #27ae60;">✔ Ваши результаты успешно сохранены!</h2>
            <p style="font-size: 17px; color: #2c3e50;">Ещё раз спасибо за участие в исследовании.</p>
            <p style="color: #666;">Теперь эту вкладку браузера можно спокойно закрыть.</p>
        </div>
    `,
    choices: jsPsych.NO_KEYS
};
/*************** FUNCTIONS ***************/

function preloadImages () {
    for (i = 1; i < 65; i++) {
        let targetCard = Object.values(cards).filter(card => card.trialNumber === i)[0];
        targetImages.push(targetCard.image);
    }
    return targetImages;
}

function addTrials (targetCard) {
    return trial = {
        type: 'html-button-response',
        stimulus: `<h3>${language.task.instruction}</h3>`,
        choices: ["../static/images/triangle_red_1.png", "../static/images/star_green_2.png", "../static/images/diamond_yellow_3.png", "../static/images/circle_blue_4.png"],
        prompt: "<img class='choice' src='" + `${targetCard.image}` + "' />",
        button_html: '<img class="topCards" src="%choice%" />',
        data: {test_part: "card", is_trial: true, card_number: targetCard.trialNumber, correct: "", image: targetCard.image, color: targetCard.color, shape: targetCard.shape, number: targetCard.number, color_rule: targetCard.colorRule, shape_rule: targetCard.shapeRule, number_rule: targetCard.numberRule, correct_in_row: 0}, applied_rule: "", applied_rule2: "", applied_rule3: "",
        conditional_function: function() {
            return counter == 1;
        },
        on_finish: function(data){
            let previousRule;
            if (actualRule == "color_rule") {
                ruleToUse = targetCard.colorRule;
                if (counter !== 0){
                    previousRule = targetCard.numberRule;
                }                        
            } else if (actualRule == "shape_rule") {
                ruleToUse = targetCard.shapeRule;
                previousRule = targetCard.colorRule;
            } else {
                ruleToUse = targetCard.numberRule;
                previousRule = targetCard.shapeRule;
            }

            data.correct_card = ruleToUse;
            data.number_of_rule = (counter%3)+1;
            data.category_completed = counter;
                
            if(parseInt(data.button_pressed) === ruleToUse){
                data.correct = true;
                numberOfCorrectResponses++;
                data.perseverative_error = 0;
                data.non_perseverative_error = 0;
            } else {
                data.correct = false;
                numberOfCorrectResponses = 0;
                if(parseInt(data.button_pressed) == previousRule) {
                    data.perseverative_error = 1;
                    data.non_perseverative_error = 0;
                } else {
                    data.perseverative_error = 0;
                    data.non_perseverative_error = 1;
                }
            }

            if (data.correct === true) {
                data.correct_in_row = numberOfCorrectResponses;
            } else {
                data.correct_in_row = 0;
                totalErrors++;
            }
            
            data.total_errors = totalErrors;    
        }          
    };
}        

function addFeedback () {
    return feedback = {
        type: 'html-button-response',
        stimulus: `<h3>${language.task.instruction}</h3>`,
        choices: ["../static/images/triangle_red_1.png", "../static/images/star_green_2.png", "../static/images/diamond_yellow_3.png", "../static/images/circle_blue_4.png"],
        button_html: '<img class="topCards" src="%choice%" />',
        stimulus_duration: 750,
        trial_duration: 750,
        data: {test_part: "feedback"},
        prompt: function(){
            var last_trial_correct = jsPsych.data.get().last(1).values()[0].correct;
            if(last_trial_correct){
                return `<p class="choice feedback" style='color: green; font-size: 5vh'>${language.feedback.correct}</p>`;
            } else {
                return `<p class="choice feedback" style='color: red; font-size: 5vh; '>${language.feedback.wrong}</p>`;
            }
        }
    };
}

function addIfNoEnd(targetCard){
    return if_node = {
        timeline: [addTrials(targetCard), addFeedback()],
        conditional_function: function(){
            return counter !== 7;
        }
    };
}

function CheckRestricted(src, restricted) {
    return !src.split("").some(ch => restricted.indexOf(ch) == -1);
}

/*************** TIMELINE ASSEMBLY ***************/

if (isMobileDevice) {
    timeline.push(mobileBlockScreen);
} else {
    timeline.push(
        welcomeIntro,
        surveyBio,
        surveyTherapy,
        {type: "fullscreen", fullscreen_mode: true},
        instructions
    );

    for (let i = 1; i < 65; i++) {
        let targetCard = Object.values(cards).filter(card => card.trialNumber === i)[0];
        timeline.push(addIfNoEnd(targetCard));
    }

    jsPsych.data.addProperties({subject: subjectId});
    timeline.push({type: "fullscreen", fullscreen_mode: false}, endTask, finalThankYou);
}

/*************** EXPERIMENT START ***************/

jsPsych.init({
    timeline: timeline,
    preload_images: preloadImages(),
    on_data_update: function () {
        if (jsPsych.data.get().last(1).values()[0].is_trial === true) {
            let nMinus1Trial = jsPsych.data.get().filter({is_trial: true}).last(1).values()[0];
            let nMinus2Trial = jsPsych.data.get().filter({is_trial: true}).last(2).values()[0];
            let nMinus3Trial = jsPsych.data.get().filter({is_trial: true}).last(3).values()[0];

            if (nMinus1Trial.trial_number > 1 && nMinus1Trial.correct === false && nMinus2Trial.correct_in_row > 4 && nMinus2Trial.correct_in_row !== 10) {
                nMinus1Trial.failure_to_maintain = 1;
            } else {
                nMinus1Trial.failure_to_maintain = 0;
            }

            if (nMinus1Trial.button_pressed == nMinus1Trial.color_rule) { appliedRules.push("C"); }
            if (nMinus1Trial.button_pressed == nMinus1Trial.shape_rule) { appliedRules.push("S"); }
            if (nMinus1Trial.button_pressed == nMinus1Trial.number_rule) { appliedRules.push("N"); }

            nMinus1Trial.applied_rules = appliedRules.join("");
            appliedRules = [];

            if (nMinus2Trial) {
                let isSame = CheckRestricted(nMinus1Trial.applied_rules, nMinus2Trial.applied_rules) || CheckRestricted(nMinus2Trial.applied_rules, nMinus1Trial.applied_rules);
                if (nMinus1Trial.correct === false && isSame === true) {
                    nMinus1Trial.perseverative_response = 1;
                } else {
                    nMinus1Trial.perseverative_response = 0;
                }
            } else {
                nMinus1Trial.perseverative_response = 0;
            }

            if (nMinus3Trial) {
                if (nMinus1Trial.correct && nMinus2Trial.correct && nMinus3Trial.correct) {
                    nMinus1Trial.conceptual_level_response = 1;
                } else {
                    nMinus1Trial.conceptual_level_response = 0;
                }
            } else {
                nMinus1Trial.conceptual_level_response = 0;
            }
        }

        if (numberOfCorrectResponses == 10) {
            numberOfCorrectResponses = 0;
            counter++;
            actualRule = rules[counter];
        }

        let interactionData = jsPsych.data.getInteractionData();
        const interactionDataOfLastTrial = interactionData.filter({'trial': jsPsych.data.get().last(1).values()[0].trial_index}).values();
        if (interactionDataOfLastTrial) {
            jsPsych.data.get().last(1).values()[0].browser_events = JSON.stringify(interactionDataOfLastTrial);
        }
    }
});
