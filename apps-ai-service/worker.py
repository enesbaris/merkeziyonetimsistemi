import pika, json, base64, psycopg2, pandas as pd, os
from docx import Document
from io import BytesIO

def ai_rag_engine(text):
    text_l = text.lower()
    if "ai_prompt:" in text_l:
        prompt = text_l.split("ai_prompt:")[1].strip()
        return f"🤖 AI PROMPT ISLENDI: {prompt[::-1].upper()} (RAG ANALIZI)"
    return "🤖 AI: Analiz tamamlandi."

def word_to_html(content):
    try:
        doc = Document(BytesIO(content))
        html = "".join([f"<p>{p.text}</p>" for p in doc.paragraphs if p.text.strip()])
        return html, "\n".join([p.text for p in doc.paragraphs])
    except: return "<div>Hata</div>", ""

def save_and_notify(data):
    try:
        db_host = os.environ.get('DB_HOST', 'localhost')
        db_user = os.environ.get('DB_USER', 'admin')
        db_pass = os.environ.get('DB_PASS', 'password123')
        db_name = os.environ.get('DB_NAME', 'mysis_db')
        conn = psycopg2.connect(dbname=db_name, user=db_user, password=db_pass, host=db_host, port="5432")
        cur = conn.cursor()
        cur.execute("INSERT INTO dynamic_contents (content_type, value) VALUES (%s, %s::jsonb)", ('ai_result', json.dumps(data)))
        cur.execute("CALL log_system_event(%s::text, %s::integer, %s::jsonb)", ('RPC_SUCCESS_NOTIFY', 1, json.dumps({"file": data['filename']})))
        conn.commit()
        cur.close()
        conn.close()
        return True
    except Exception as e:
        print(f"DB Error: {e}")
        return False

def callback(ch, method, properties, body):
    data = json.loads(body)
    print(f"[*] {data['filename']} isleniyor...")
    file_bytes = base64.b64decode(data['content'])
    if data['filename'].lower().endswith('.docx'):
        html, text = word_to_html(file_bytes)
    elif data['filename'].lower().endswith(('.png', '.jpg', '.jpeg')):
        base64_str = base64.b64encode(file_bytes).decode('utf-8')
        html = f"<div style='text-align: center;'><img src='data:image/jpeg;base64,{base64_str}' style='max-width: 100%; border-radius: 10px; box-shadow: 0 10px 20px rgba(0,0,0,0.2);' /></div>"
        text = "Resim analizi"
    elif data['filename'].lower().endswith(('.xls', '.xlsx')):
        try:
            df = pd.read_excel(BytesIO(file_bytes))
            html = df.to_html(classes="table table-bordered", index=False)
            text = "Excel Tablosu Analizi"
        except Exception as e:
            html = "<div>Hata: Excel dosyası okunamadı.</div>"
            text = "Hata"
    elif data['filename'].lower().endswith('.pdf'):
        base64_str = base64.b64encode(file_bytes).decode('utf-8')
        html = f"<object data='data:application/pdf;base64,{base64_str}#view=FitH' type='application/pdf' width='100%' height='800px' style='border-radius:10px;'><p>PDF görüntülenemiyor.</p></object>"
        text = "PDF Belge Analizi"
    else:
        text = file_bytes.decode('utf-8', errors='ignore')
        html = f"<div>{text}</div>"
    
    text = text.replace('\x00', '')
    html = html.replace('\x00', '')
    ai_msg = ai_rag_engine(text)
    final_html = f"<div style='border:4px solid #3b82f6; padding:30px; border-radius:15px; background:#f8fafc; margin-bottom:30px; font-weight:900;'>{ai_msg}</div>{html}"
    if save_and_notify({"filename": data['filename'], "html_content": final_html}):
        print(f"[+] RPC BILDIRIMI GONDERILDI")
        ch.basic_ack(delivery_tag=method.delivery_tag)

def start():
    print("-----------------------------------------")
    print("MYSIS - MUHAMMED ENES BARIS AI WORKER")
    print("-----------------------------------------")
    rabbitmq_host = os.environ.get('RABBITMQ_HOST', 'localhost')
    conn = pika.BlockingConnection(pika.ConnectionParameters(host=rabbitmq_host))
    ch = conn.channel()
    ch.queue_declare(queue='ai_tasks', durable=True)
    ch.basic_consume(queue='ai_tasks', on_message_callback=callback)
    print("[*] Gorev bekleniyor...")
    ch.start_consuming()

if __name__ == "__main__":
    start()