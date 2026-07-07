import sys
import json
import os
from pedalboard_rack import apply_effects

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No input file provided"}))
        sys.exit(1)

    input_file = sys.argv[1]
    
    # 🌟 الجديد: استلام إعدادات الفلاتر من Node.js كـ JSON، وإلا نستخدم قيم فارغة
    try:
        effects_config = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
    except:
        effects_config = {}

    dir_name = os.path.dirname(input_file)
    base_name = os.path.basename(input_file)
    output_file = os.path.join(dir_name, f"processed_{base_name}")

    try:
        # تمرير الإعدادات الحقيقية بدلاً من الوهمية
        apply_effects(input_file, output_file, effects_config)
        
        print(json.dumps({
            "success": True, 
            "processed_file": output_file
        }))
        sys.exit(0)
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)

if __name__ == "__main__":
    main()