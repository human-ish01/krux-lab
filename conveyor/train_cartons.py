"""Teach YOLO the 'carton' class from the Isaac Sim pictures."""
from pathlib import Path

from ultralytics import YOLO

HERE = Path(__file__).parent

if __name__ == "__main__":                 # Windows: stops workers re-running this file
    model = YOLO("yolo26n.pt")             # start from what it already knows (80 classes)
    results = model.train(
        data="isaac_cartons.yaml",         # where the pictures + labels are, class names
        epochs=20,                         # 20 full passes over the 1,800 training pictures
        imgsz=960,                         # our frames are 960 wide; don't shrink cartons
        device=0,                          # your RTX 5060 Ti
        workers=0,                         # default workers crash on Windows (CUDA "resource already mapped")
        project=str(HERE / "runs" / "detect"),  # without this, Ultralytics used a runs folder set globally elsewhere on this PC
        name="cartons",                    # output goes to conveyor\runs\detect\cartons\
        exist_ok=True,
    )
    print("mAP50 on held-out run:", results.box.map50)
