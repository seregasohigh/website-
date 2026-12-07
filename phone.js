(function () {
  'use strict';
  const input = document.querySelector('#contact-phone');
  if (!input || !window.intlTelInput || !window.skaPhoneUtils) return;
  const form = input.form;
  const error = document.querySelector('#phone-error');
  const names = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['ru'], { type: 'region' }) : null;
  const translations = {
    selectedCountryAriaLabel: 'Выбранная страна',
    noCountrySelected: 'Выберите страну',
    countryListAriaLabel: 'Страны и телефонные коды',
    searchPlaceholder: 'Страна или код: Россия, +7…',
    clearSearchAriaLabel: 'Очистить поиск',
    zeroSearchResults: 'Подходящих стран не найдено',
    oneSearchResult: 'Найдена одна страна',
    multipleSearchResults: 'Найдено стран: ${count}'
  };
  if (names) window.intlTelInput.getCountryData().forEach(country => {
    translations[country.iso2] = names.of(country.iso2.toUpperCase());
  });
  const iti = window.intlTelInput(input, {
    initialCountry: 'ru',
    separateDialCode: true,
    countrySearch: true,
    countryOrder: ['ru', 'kz', 'by', 'am', 'ge', 'az', 'uz', 'kg', 'tj'],
    i18n: translations,
    strictMode: true,
    formatAsYouType: false,
    formatOnDisplay: false,
    autoPlaceholder: 'aggressive',
    customPlaceholder: placeholder => placeholder.replace(/\D/g, ''),
    validationNumberTypes: null,
    useFullscreenPopup: false,
    hiddenInput: () => ({ phone: 'phone', country: 'phone_country' }),
    loadUtils: () => Promise.resolve({ default: window.skaPhoneUtils })
  });
  let normalising = false;
  function clearError() {
    input.setCustomValidity('');
    input.removeAttribute('aria-invalid');
    error.textContent = '';
  }
  function normalise() {
    if (normalising) return;
    normalising = true;
    const raw = input.value;
    if (raw.startsWith('+')) iti.setNumber('+' + raw.replace(/\D/g, '').slice(0, 15));
    input.value = input.value.replace(/\D/g, '').slice(0, 15);
    const utils = window.skaPhoneUtils;
    const country = iti.getSelectedCountryData().iso2;
    // Also enforce length for mobile keyboards, autofill and pasted text.
    while (input.value && ((iti.maxCoreNumberLength && utils.getCoreNumber(iti.getNumber(), country).length > iti.maxCoreNumberLength) || utils.getValidationError(iti.getNumber(), country) === 3)) {
      input.value = input.value.slice(0, -1);
    }
    normalising = false;
    clearError();
  }
  function validate() {
    clearError();
    if (input.value && !iti.isValidNumber()) {
      const message = 'Проверьте номер: укажите все цифры для выбранной страны.';
      input.setCustomValidity(message);
      input.setAttribute('aria-invalid', 'true');
      error.textContent = message;
      return false;
    }
    return true;
  }
  input.addEventListener('input', normalise);
  input.addEventListener('countrychange', () => { normalise(); });
  input.addEventListener('blur', validate);
  input.addEventListener('invalid', () => {
    error.textContent = input.value ? input.validationMessage : 'Укажите телефон для связи.';
    input.setAttribute('aria-invalid', 'true');
  });
  form.addEventListener('submit', event => {
    if (!validate()) {
      event.preventDefault();
      input.reportValidity();
    }
  });
  form.addEventListener('reset', () => {
    setTimeout(() => { iti.setCountry('ru'); iti.setNumber(''); clearError(); }, 0);
  });
  iti.promise.then(() => { normalise(); });
})();