// Makes the footer email copy itself when clicked, and adds a copy icon.
document.addEventListener('DOMContentLoaded', function() {
    const container = document.querySelector('footer .email');
    if (!container || !navigator.clipboard) return;

    const COPY = '[]]';
    const FLICKER = ['[/]', '[-]', '[\\]', '[|]', '[*]', '[+]'];
    const email = container.textContent.trim();
    // Matches the breakpoint in styles.css; [copied] would wrap on narrow phones
    const narrow = window.matchMedia('(max-width: 382px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    // A button element so it works with the keyboard; styled as plain text
    const button = document.createElement('button');
    const address = document.createElement('span');
    const icon = document.createElement('span');
    const status = document.createElement('span');
    let timer;

    button.type = 'button';
    button.className = 'copy-email';
    button.title = 'Copy email';
    button.setAttribute('aria-label', 'Copy email ' + email);
    address.className = 'copy-email-address';
    address.textContent = email;
    icon.className = 'copy-email-icon';
    show(COPY);
    status.className = 'visually-hidden';
    status.setAttribute('role', 'status');

    function show(text) {
        // Words get a wrapper so they stay level with the email
        icon.innerHTML = text.replace(/[a-z]+/, '<span class="copy-email-word">$&</span>');
        icon.classList.toggle('copy-email-stacked', text === COPY);
    }

    // Flickers through ASCII characters, then lands on the given text
    function flickerTo(text, done) {
        const frames = reducedMotion.matches ? [text] : FLICKER.concat(text);
        clearTimeout(timer);
        (function next() {
            show(frames.shift());
            if (frames.length) timer = setTimeout(next, 45);
            else if (done) done();
        })();
    }

    function finish(text, message) {
        status.textContent = message;
        flickerTo(text, function() {
            timer = setTimeout(function() {
                status.textContent = '';
                flickerTo(COPY);
            }, 1200);
        });
    }

    button.addEventListener('click', function() {
        navigator.clipboard.writeText(email).then(
            function() { finish(narrow.matches ? 'copied' : '[copied]', 'Email copied'); },
            function() { finish('[!!]', 'Could not copy email'); }
        );
    });

    button.append(address, ' ', icon);
    container.replaceChildren(button, status);
});
