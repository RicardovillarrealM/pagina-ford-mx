<?php

namespace App\Services;

class ProfanityFilter
{
    protected $badWords = [
        // Universal / English
        'fuck', 'shit', 'bitch', 'asshole', 'dick', 'pussy', 'whore', 'slut', 'cunt', 'bastard',
        'cock', 'wanker', 'twat', 'nigger', 'faggot', 'spic', 'kike', 'chink',

        // Mexican / Spanish (Common & Strong)
        'puto', 'puta', 'putos', 'putas', 'putito', 'putita', 'putiza',
        'pendejo', 'pendeja', 'pendejos', 'pendejas', 'pendejada',
        'verga', 'vergas', 'vergazo', 'verguenza', // context matters, but usually filtered in reviews
        'chinga', 'chingar', 'chingadazo', 'chingada', 'chingadera', 'chingado', 'chingados', 'chingon', 'chingona',
        'culo', 'culero', 'culear', 'culeros',
        'cabron', 'cabrona', 'cabrones',
        'mamada', 'mamar', 'mamadas', 'mamador', 'mamon',
        'pinche', 'pinches',
        'mierda', 'mierdas',
        'caca',
        'stupid', 'estupido', 'estupida', 'imbecil', 'idiota',
        'tarado', 'tarada',
        'joto', 'jotos',
        'maricon', 'maricones',
        'puñetas',
        'panocha',
        'chupar', // Context heavy, but often used profanely
        'hdp', 'hdspm', 'alc', 'alv', // Acronyms
        'verguear',
        'zorra', 'zorrra',
        'mongol', 'mongolo' 
    ];

    /**
     * Replaces profanity in the given text with asterisks.
     *
     * @param string $text
     * @return string
     */
    public function filter(string $text): string
    {
        $filterCount = 0;
        
        foreach ($this->badWords as $word) {
            // Create a regex pattern that handles:
            // - Case insensitivity (i)
            // - Leetspeak substitutions (e.g., 4 for a, 1 for i, etc.)
            // - Accents (e.g., á, é, í, ó, ú)
            // - Repeating characters (e.g., faaacckk)
            
            $pattern = $this->generatePattern($word);
            
            // Apply the filter using preg_replace_callback to preserve length
            $text = preg_replace_callback($pattern, function ($matches) {
                return str_repeat('*', mb_strlen($matches[0]));
            }, $text ?? '', -1, $count);
            
            $filterCount += $count;
        }

        return $text;
    }

    /**
     * Generates a flexible regex pattern for a specific word.
     *
     * @param string $word
     * @return string
     */
    protected function generatePattern(string $word): string
    {
        $chars = mb_str_split($word);
        $pattern = '/\b'; // Word boundary start

        foreach ($chars as $char) {
            $pattern .= $this->getCharPattern($char);
        }

        $pattern .= '\b/iu'; // Word boundary end, case insensitive, unicode
        return $pattern;
    }

    /**
     * Returns the regex pattern for a single character, handling substitutions.
     *
     * @param string $char
     * @return string
     */
    protected function getCharPattern(string $char): string
    {
        // Basic Leetspeak and Accent mapping
        $map = [
            'a' => '[a@4áàâäã]',
            'b' => '[b8]',
            'c' => '[c\(<]',
            'd' => '[d]',
            'e' => '[e3éèêë]',
            'f' => '[f]',
            'g' => '[g69]',
            'h' => '[h]',
            'i' => '[i1!íìîï]',
            'j' => '[j]',
            'k' => '[k]',
            'l' => '[l1|]',
            'm' => '[m]',
            'n' => '[nñ]',
            'o' => '[o0óòôöõ]',
            'p' => '[p]',
            'q' => '[q9]',
            'r' => '[r]',
            's' => '[s5$z]',
            't' => '[t7+]',
            'u' => '[uúùûüv]', // v is common sub for u in textspeak sometimes
            'v' => '[v]', 
            'w' => '[w]',
            'x' => '[x]',
            'y' => '[y]',
            'z' => '[z2s]',
        ];

        $lowerChar = mb_strtolower($char, 'UTF-8');
        
        if (isset($map[$lowerChar])) {
            return $map[$lowerChar] . '+'; // Allow repetition (e.g., fuuuck)
        }

        return preg_quote($char, '/') . '+';
    }
}
