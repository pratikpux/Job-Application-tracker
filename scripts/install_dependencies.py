import subprocess
import sys
import os

def install_package(package):
    """Install a package using pip"""
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", package])
        print(f"✓ Successfully installed {package}")
        return True
    except subprocess.CalledProcessError:
        print(f"✗ Failed to install {package}")
        return False

def download_spacy_model():
    """Download spaCy English model"""
    try:
        subprocess.check_call([sys.executable, "-m", "spacy", "download", "en_core_web_sm"])
        print("✓ Successfully downloaded spaCy English model")
        return True
    except subprocess.CalledProcessError:
        print("✗ Failed to download spaCy model")
        return False

def main():
    """Install all required dependencies for the resume parser"""
    
    print("Installing Job Application Tracker Dependencies...")
    print("=" * 50)
    
    # Required packages
    packages = [
        "fastapi==0.104.1",
        "uvicorn[standard]==0.24.0",
        "motor==3.3.2",
        "pymongo==4.6.0",
        "pydantic==2.5.0",
        "python-multipart==0.0.6",
        "python-dotenv==1.0.0",
        "PyPDF2==3.0.1",
        "spacy==3.7.2",
        "python-jose[cryptography]==3.3.0",
        "passlib[bcrypt]==1.7.4",
        "aiofiles==23.2.1"
    ]
    
    failed_packages = []
    
    for package in packages:
        if not install_package(package):
            failed_packages.append(package)
    
    print("\n" + "=" * 50)
    
    if failed_packages:
        print("Some packages failed to install:")
        for package in failed_packages:
            print(f"  • {package}")
    else:
        print("All packages installed successfully!")
    
    # Download spaCy model
    print("\nDownloading spaCy English model...")
    download_spacy_model()
    
    print("\n" + "=" * 50)
    print("Installation completed!")
    print("\nNext steps:")
    print("1. Set up MongoDB (local or Atlas)")
    print("2. Copy .env.example to .env and configure")
    print("3. Run: python scripts/setup_database.py")
    print("4. Start the API: uvicorn backend.main:app --reload")

if __name__ == "__main__":
    main()
