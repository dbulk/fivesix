const appElement = document.getElementById('app');

if (appElement) {
    appElement.textContent = 'Hello, World!';
} else {
    console.error('Could not find element with id "app"');
}
