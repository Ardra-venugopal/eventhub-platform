const fetch = globalThis.fetch || require('node-fetch');

(async () => {
    try {
        const response = await fetch('http://localhost:8000/addEvent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id: 'evt_debug_' + Date.now(),
                title: 'Debug Event',
                date: '2026-04-25T10:00',
                location: 'Debug Location',
                type: 'open',
                capacity: 100,
                description: 'Debug description'
            })
        });
        console.log('Status:', response.status);
        console.log('OK:', response.ok);
        console.log('Text:', await response.text());
    } catch (err) {
        console.error('Fetch error:', err);
    }
})();
