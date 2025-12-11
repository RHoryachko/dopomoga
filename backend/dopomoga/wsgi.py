"""
WSGI config for dopomoga project.
"""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'dopomoga.settings')

application = get_wsgi_application()
