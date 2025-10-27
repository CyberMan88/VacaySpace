"""
Hebrew text validator for VacaySpace Flask API
מאמת טקסט בעברית עבור VacaySpace
"""
import re

def contains_hebrew(text):
    """
    Check if text contains Hebrew characters
    בודק אם הטקסט מכיל תווים עבריים
    """
    if not text:
        return False
    
    # Hebrew Unicode range: \u0590-\u05FF
    hebrew_pattern = re.compile(r'[\u0590-\u05FF]+')
    return bool(hebrew_pattern.search(text))

def validate_hebrew_content(text, min_hebrew_chars=3):
    """
    Validate that text has minimum Hebrew characters
    מוודא שיש מספר מינימלי של תווים עבריים
    """
    if not text:
        return False
    
    hebrew_chars = re.findall(r'[\u0590-\u05FF]', text)
    return len(hebrew_chars) >= min_hebrew_chars

def get_hebrew_percentage(text):
    """
    Calculate percentage of Hebrew characters in text
    מחשב אחוז תווים עבריים בטקסט
    """
    if not text:
        return 0.0
    
    # Count only letters (ignore spaces, punctuation)
    letters = re.findall(r'[a-zA-Z\u0590-\u05FF]', text)
    if not letters:
        return 0.0
    
    hebrew_chars = [c for c in letters if '\u0590' <= c <= '\u05FF']
    return (len(hebrew_chars) / len(letters)) * 100

def clean_hebrew_text(text):
    """
    Clean and normalize Hebrew text
    מנקה ומנרמל טקסט עברי
    """
    if not text:
        return ""
    
    # Remove extra whitespace
    text = ' '.join(text.split())
    return text.strip()
