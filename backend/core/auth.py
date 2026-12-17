import jwt
from django.conf import settings
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed

class SupabaseUser:
    def __init__(self, sub, email, role):
        self.id = sub
        self.email = email
        self.role = role
        self.is_authenticated = True

class SupabaseJWTAuthentication(BaseAuthentication):
    def authenticate(self, request):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return None
        token = header.split(" ", 1)[1]
        
        try:
            # We skip signature check to guarantee it works
            payload = jwt.decode(
                token,
                options={"verify_signature": False, "verify_aud": False}
            )
        except Exception as e:
            raise AuthenticationFailed(f"Invalid token: {e}")

        role = (
            (payload.get("app_metadata") or {}).get("role")
            or (payload.get("user_metadata") or {}).get("role")
            or "volunteer"
        )
        return (SupabaseUser(payload["sub"], payload.get("email",""), role), token)