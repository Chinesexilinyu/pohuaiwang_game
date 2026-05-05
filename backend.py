from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
import json
import os
from dataclasses import dataclass
from typing import List, Dict, Optional

app = Flask(__name__)
CORS(app)

CONFIG_FILE = 'game_config.json'
DEFAULT_CONFIG = {
    "items": [
        {"id": "desk", "hp": 3, "name": "书桌", "emoji": "🪑"},
        {"id": "computer", "hp": 4, "name": "电脑", "emoji": "💻", "special": True},
        {"id": "phone", "hp": 2, "name": "手机", "emoji": "📱", "special": True},
        {"id": "cup", "hp": 1, "name": "水杯", "emoji": "🥛"},
        {"id": "books", "hp": 5, "name": "课本", "emoji": "📚"},
        {"id": "lamp", "hp": 2, "name": "台灯", "emoji": "💡"},
        {"id": "bed", "hp": 6, "name": "床", "emoji": "🛏️"},
        {"id": "bed_curtain", "hp": 3, "name": "床帘", "emoji": "🚪", "special": True},
        {"id": "chair", "hp": 2, "name": "椅子", "emoji": "🪑"},
        {"id": "clothes", "hp": 1, "name": "脏衣服", "emoji": "👕"},
        {"id": "snack", "hp": 1, "name": "零食", "emoji": "🍟"},
        {"id": "poster", "hp": 2, "name": "海报", "emoji": "🖼️"}
    ],
    "effects": {
        "particleCount": 50,
        "explosionParticleCount": 8,
        "destroyParticleCount": 12,
        "comboTimeout": 2000
    },
    "performance": {
        "maxActiveParticles": 30,
        "animationFrameLimit": 60
    },
    "special_contents": {
        "computer": [
            "👨‍🏫 导师：今晚必须交！",
            "👨‍🏫 导师：这点事都做不好？",
            "👨‍🏫 导师：别人都能加班！"
        ],
        "phone": [
            "💔 我们分手吧",
            "💔 你很好但不合适",
            "💔 我有新对象了"
        ],
        "bed_curtain": [
            "💤 呼~~~噜~~~",
            "💤 音量：100分贝！",
            "💤 震耳欲聋！"
        ]
    }
}

@dataclass
class GameResource:
    id: str
    path: str
    type: str
    size: int
    last_modified: float

class ResourceManager:
    def __init__(self):
        self.resources: List[GameResource] = []
        self.scan_resources()
    
    def scan_resources(self):
        self.resources = []
        for root, dirs, files in os.walk('.'):
            for file in files:
                if file.endswith(('.html', '.css', '.js', '.png', '.jpg', '.gif', '.wav', '.mp3')):
                    path = os.path.join(root, file)
                    stat = os.stat(path)
                    self.resources.append(GameResource(
                        id=os.path.splitext(file)[0],
                        path=path,
                        type=os.path.splitext(file)[1][1:],
                        size=stat.st_size,
                        last_modified=stat.st_mtime
                    ))
    
    def get_resource(self, resource_id: str) -> Optional[GameResource]:
        return next((r for r in self.resources if r.id == resource_id), None)
    
    def get_all_resources(self) -> List[Dict]:
        return [vars(r) for r in self.resources]

resource_manager = ResourceManager()

def load_config():
    if os.path.exists(CONFIG_FILE):
        with open(CONFIG_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return DEFAULT_CONFIG

def save_config(config):
    with open(CONFIG_FILE, 'w', encoding='utf-8') as f:
        json.dump(config, f, ensure_ascii=False, indent=2)

@app.route('/')
def serve_index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('.', path)

@app.route('/api/config', methods=['GET'])
def get_config():
    config = load_config()
    return jsonify(config)

@app.route('/api/config', methods=['PUT'])
def update_config():
    new_config = request.json
    save_config(new_config)
    return jsonify({"status": "success", "message": "配置更新成功"})

@app.route('/api/resources', methods=['GET'])
def get_resources():
    resource_type = request.args.get('type')
    resources = resource_manager.get_all_resources()
    if resource_type:
        resources = [r for r in resources if r['type'] == resource_type]
    return jsonify(resources)

@app.route('/api/resources/scan', methods=['POST'])
def scan_resources():
    resource_manager.scan_resources()
    return jsonify({"status": "success", "message": "资源扫描完成", "count": len(resource_manager.resources)})

@app.route('/api/effects/config', methods=['GET'])
def get_effects_config():
    config = load_config()
    return jsonify(config['effects'])

@app.route('/api/effects/config', methods=['PUT'])
def update_effects_config():
    config = load_config()
    new_effects = request.json
    config['effects'] = new_effects
    save_config(config)
    return jsonify({"status": "success", "message": "特效配置更新成功"})

@app.route('/api/performance/config', methods=['GET'])
def get_performance_config():
    config = load_config()
    return jsonify(config['performance'])

@app.route('/api/performance/config', methods=['PUT'])
def update_performance_config():
    config = load_config()
    new_perf = request.json
    config['performance'] = new_perf
    save_config(config)
    return jsonify({"status": "success", "message": "性能配置更新成功"})

@app.route('/api/items', methods=['GET'])
def get_items():
    config = load_config()
    return jsonify(config['items'])

@app.route('/api/items/<item_id>/special', methods=['GET'])
def get_item_special_content(item_id):
    config = load_config()
    contents = config['special_contents'].get(item_id, [])
    return jsonify(contents)

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "ok", "message": "服务运行正常"})

if __name__ == '__main__':
    if not os.path.exists(CONFIG_FILE):
        save_config(DEFAULT_CONFIG)
    print('🚀 无敌破坏王游戏后端服务启动中...')
    print('📦 资源管理器初始化完成')
    print(f'🎮 已加载 {len(resource_manager.resources)} 个游戏资源')
    app.run(host='0.0.0.0', port=5000, debug=True)
