document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const textInput = document.getElementById('text-input');
    const translateBtn = document.getElementById('translate-btn');
    const stopBtn = document.getElementById('stop-btn');
    const morseOutput = document.getElementById('morse-output');

    // Morse Code Mapping
    const morseCodeMap = {
        'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.',
        'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..',
        'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.',
        'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-',
        'Y': '-.--', 'Z': '--..', '1': '.----', '2': '..---', '3': '...--',
        '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..',
        '9': '----.', '0': '-----', ' ': '/', '.': '.-.-.-', ',': '--..--',
        '?': '..--..', "'": '.----.', '!': '-.-.--', '/': '-..-.', '(': '-.--.',
        ')': '-.--.-', '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-',
        '+': '.-.-.', '-': '-....-', '_': '..--.-', '"': '.-..-.', '$': '...-..-',
        '@': '.--.-.'
    };
    
    // Define timing units
    const dotPause = 0.08; 
    const letterPause = dotPause * 3; 
    const wordPause = dotPause * 7; 

    // Create separate players for your custom sounds
    const dotPlayer = new Tone.Player({
        url: "audio/dot.wav"
    }).toDestination();
    
    const dashPlayer = new Tone.Player({
        url: "audio/dash.wav"
    }).toDestination();

    const endingPlayer = new Tone.Player({
        url: "audio/ending.wav"
    }).toDestination();

    // --- Main Translation and Playback Logic ---
    translateBtn.addEventListener('click', async () => {
        await Tone.start();
        Tone.Transport.stop();
        Tone.Transport.cancel();
        
        morseOutput.textContent = 'Preparing playback...';

        try {
            const inputText = textInput.value.toUpperCase();
            let morseString = '';
            let currentTime = 0;

            for (const char of inputText) {
                if (morseCodeMap[char]) {
                    const code = morseCodeMap[char];
                    morseString += code + ' ';

                    if (char === ' ') {
                        currentTime += wordPause;
                    } else {
                        for (const symbol of code) {
                            if (symbol === '.') {
                                Tone.Transport.schedule(time => {
                                    dotPlayer.start(time);
                                }, currentTime);
                                currentTime += dotPlayer.buffer.duration + dotPause;
                            } else if (symbol === '-') {
                                Tone.Transport.schedule(time => {
                                    dashPlayer.start(time);
                                }, currentTime);
                                currentTime += dashPlayer.buffer.duration + dotPause;
                            }
                        }
                        currentTime += letterPause;
                    }
                }
            }

            morseOutput.textContent = morseString.trim();

            Tone.Transport.schedule(time => {
                endingPlayer.start(time);
            }, currentTime);

            Tone.Transport.start();

        } catch (error) {
            console.error("Error during playback:", error);
            morseOutput.textContent = "An error occurred during playback.";
        }
    });

    // --- Stop Button Logic ---
    stopBtn.addEventListener('click', () => {
        Tone.Transport.stop();
        Tone.Transport.cancel();
        dotPlayer.stop();
        dashPlayer.stop();
        endingPlayer.stop(); 
        morseOutput.textContent = "Playback stopped.";
    });
});