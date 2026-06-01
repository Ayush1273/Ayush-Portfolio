"""
Portfolio Backend Server
========================
Serves static files + handles email sending via Gmail SMTP.
Run with: python server.py
Access at: http://localhost:8080
"""

import http.server
import json
import smtplib
import threading
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from urllib.parse import urlparse
import os

PORT = 8080
GMAIL_USER = "ayush03shekhar@gmail.com"
GMAIL_APP_PASSWORD = "hepceywcckndwgaf"


def send_email(to_email, subject, html_body):
    """Send an email using Gmail SMTP with App Password."""
    msg = MIMEMultipart("alternative")
    msg["From"] = GMAIL_USER
    msg["To"] = to_email
    msg["Subject"] = subject
    msg.attach(MIMEText(html_body, "html"))

    with smtplib.SMTP("smtp.gmail.com", 587) as server:
        server.starttls()
        server.login(GMAIL_USER, GMAIL_APP_PASSWORD)
        server.sendmail(GMAIL_USER, to_email, msg.as_string())


class PortfolioHandler(http.server.SimpleHTTPRequestHandler):
    """Custom handler that serves static files and handles the /send-email API."""

    def do_OPTIONS(self):
        """Handle CORS preflight requests."""
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_POST(self):
        if self.path == "/send-email":
            self._handle_send_email()
        else:
            self.send_error(404, "Not Found")

    def _handle_send_email(self):
        try:
            content_length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(content_length)
            data = json.loads(body.decode("utf-8"))

            user_name = data.get("name", "User")
            user_email = data.get("email", "")
            domain = data.get("domain", "N/A")
            salary = data.get("salary", "N/A")
            message = data.get("message", "No additional message provided.")

            if not user_email:
                self._json_response(400, {"status": "error", "message": "Email is required."})
                return

            # --- EMAIL 1: Auto-reply to the user ---
            user_subject = "Query Received - Ayush Shekhar"
            user_body = f"""
            <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border-radius: 12px; background: #f9f9f9;">
                <div style="text-align: center; margin-bottom: 25px;">
                    <h1 style="color: #0026a3; font-size: 24px; margin: 0;">Ayush Shekhar</h1>
                    <p style="color: #888; font-size: 13px; margin-top: 5px;">AI Engineer &bull; Portfolio</p>
                </div>
                <div style="background: #ffffff; padding: 25px; border-radius: 10px; border: 1px solid #e0e0e0;">
                    <p style="color: #333; font-size: 16px; line-height: 1.8;">Dear <strong>{user_name}</strong>,</p>
                    <p style="color: #333; font-size: 15px; line-height: 1.8;">
                        Thank you for reaching out to us. We have received your query successfully and appreciate your interest. 
                        I am currently reviewing your request and will get back to you as soon as possible with the required information.
                    </p>
                    <br>
                    <p style="color: #333; font-size: 15px;">Best regards,</p>
                    <p style="color: #0026a3; font-size: 16px; font-weight: bold;">Ayush Shekhar</p>
                </div>
                <p style="text-align: center; color: #aaa; font-size: 11px; margin-top: 20px;">This is an automated response from ayushshekhar.com</p>
            </div>
            """

            # --- EMAIL 2: Notification to admin (Ayush) ---
            admin_subject = f"🚨 NEW PROJECT INQUIRY: {user_name}"
            admin_body = f"""
            <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 25px; border: 2px solid #0026a3; border-radius: 12px; background: #fefefe;">
                <h2 style="color: #0026a3; margin-top: 0;">🔔 New Portfolio Inquiry!</h2>
                <p style="color: #555;">You have received a new collaboration request from your website.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <table style="width: 100%; border-collapse: collapse;">
                    <tr><td style="padding: 10px 0; color: #888; width: 140px; vertical-align: top;"><strong>Client Name</strong></td><td style="padding: 10px 0; color: #333;">{user_name}</td></tr>
                    <tr><td style="padding: 10px 0; color: #888; vertical-align: top;"><strong>Client Email</strong></td><td style="padding: 10px 0;"><a href="mailto:{user_email}" style="color: #0026a3;">{user_email}</a></td></tr>
                    <tr><td style="padding: 10px 0; color: #888; vertical-align: top;"><strong>Domain</strong></td><td style="padding: 10px 0; color: #333;">{domain}</td></tr>
                    <tr><td style="padding: 10px 0; color: #888; vertical-align: top;"><strong>Budget / Salary</strong></td><td style="padding: 10px 0; color: #333;">{salary}</td></tr>
                </table>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="color: #888; font-size: 13px;"><strong>Additional Message:</strong></p>
                <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; color: #333; font-style: italic; line-height: 1.7;">
                    {message if message else "No additional message provided."}
                </div>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="font-size: 11px; color: #aaa; text-align: center;">Sent automatically from your portfolio website</p>
            </div>
            """

            # Send both emails (user auto-reply + admin notification)
            send_email(user_email, user_subject, user_body)
            send_email(GMAIL_USER, admin_subject, admin_body)

            self._json_response(200, {"status": "success", "message": "Both emails sent successfully!"})

        except smtplib.SMTPAuthenticationError:
            self._json_response(500, {"status": "error", "message": "Gmail authentication failed. Check App Password."})
        except smtplib.SMTPException as e:
            self._json_response(500, {"status": "error", "message": f"SMTP error: {str(e)}"})
        except Exception as e:
            self._json_response(500, {"status": "error", "message": f"Server error: {str(e)}"})

    def _json_response(self, code, data):
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode("utf-8"))

    def log_message(self, format, *args):
        """Custom log format."""
        print(f"[Server] {args[0]}")


def run():
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    with http.server.HTTPServer(("", PORT), PortfolioHandler) as httpd:
        print(f"\n>>> Portfolio Server running at http://localhost:{PORT}")
        print(f">>> Email endpoint: POST http://localhost:{PORT}/send-email")
        print(f">>> Press Ctrl+C to stop\n")
        httpd.serve_forever()


if __name__ == "__main__":
    run()
