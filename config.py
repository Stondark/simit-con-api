"""
Configuration settings for SIMIT API
"""

import os

# SIMIT API Configuration
SIMIT_CONFIG = {
    "captcha_api_url": "https://qxcaptcha.fcm.org.co/api.php",
    "consulta_url": "https://consultasimit.fcm.org.co/simit/microservices/estado-cuenta-simit/estadocuenta/consulta",
    
    # HTTP Headers (keep these updated for reliability)
    "headers": {
        "Host": "consultasimit.fcm.org.co",
        "Connection": "keep-alive",
        "sec-ch-ua-platform": "\"Windows\"",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/138.0.0.0 Safari/537.36",
        "Accept": "*/*",
        "sec-ch-ua": "\"Not)A;Brand\";v=\"8\", \"Chromium\";v=\"138\", \"Google Chrome\";v=\"138\"",
        "Content-Type": "application/json",
        "sec-ch-ua-mobile": "?0",
        "Origin": "https://www.fcm.org.co",
        "Sec-Fetch-Site": "same-site",
        "Sec-Fetch-Mode": "cors",
        "Sec-Fetch-Dest": "empty",
        "Referer": "https://www.fcm.org.co/",
        "Accept-Encoding": "gzip, deflate, br, zstd",
        "Accept-Language": "en-US,en;q=0.9",
        "Cookie": os.getenv("SIMIT_COOKIES", "_gid=GA1.3.797019399.1752377145; _gcl_au=1.1.2122662411.1752377159; _ga=GA1.3.823581663.1752377145; _gat_UA-113777949-32=1; _ga_8TBQXXE1D2=GS2.1.s1752377159$o1$g1$t1752377227$j57$l0$h0; _ga_ZE30GV3HVM=GS2.3.s1752377159$o1$g1$t1752377227$j57$l0$h0")
    }
}

# API Configuration
API_CONFIG = {
    "title": "SIMIT Consulta API",
    "description": "API service for automated SIMIT estado de cuenta lookups",
    "version": "1.0.0",
    "host": "0.0.0.0",
    "port": 8000,
    "debug": os.getenv("DEBUG", "false").lower() == "true"
}

# Timeouts and Limits
TIMEOUT_CONFIG = {
    "page_load_timeout": 30,
    "request_timeout": 30,
    "captcha_solve_timeout": 300,  # 5 minutes max for CAPTCHA solving
    "max_nonce_attempts": 1000000
}

# Logging Configuration
LOGGING_CONFIG = {
    "level": os.getenv("LOG_LEVEL", "INFO"),
    "format": "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
}
