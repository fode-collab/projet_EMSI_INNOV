from app import create_app, db
from app.models import Farmer, CapteurIoT, ImageSol

app = create_app()

@app.shell_context_processor
def make_shell_context():
    return {'db': db, 'Farmer': Farmer, 'CapteurIoT': CapteurIoT, 'ImageSol': ImageSol}

if __name__ == '__main__':
    app.run(debug=True)
