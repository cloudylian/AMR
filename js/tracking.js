(function () {
  "use strict";

  function $(id) {
    return document.getElementById(id);
  }

  var req = AMR.store.get("request");
  var p = req && AMR.findProduct(req.productId);

  var empty = $("trackingEmpty");
  var box = $("trackingBox");

  if (!p) {
    empty.hidden = false;
    return;
  }

  box.hidden = false;

  $("trkProduct").textContent = p.name;
  $("trkDest").textContent = p.shelf ? ("Rak " + p.shelf) : "-";
  $("trkStatus").textContent = "Siap";
  $("trkPos").textContent = "Menunggu data robot";
  $("trkMessage").textContent = "Halaman ini tidak memakai mode simulasi. Status robot akan diambil dari ROS.";
  $("rosStatus").textContent = "Belum terhubung";

  var robotDot = $("robotDot");
  var connectBtn = $("connectRosBtn");

  connectBtn.addEventListener("click", function () {
    if (!AMR_CONFIG.rosbridgeUrl) {
      $("rosStatus").textContent = "rosbridgeUrl belum diisi";
      $("trkStatus").textContent = "Gagal koneksi";
      return;
    }

    $("rosStatus").textContent = "Menghubungkan...";
    $("trkStatus").textContent = "Connecting";

    try {
      var ros = new ROSLIB.Ros({
        url: AMR_CONFIG.rosbridgeUrl
      });

      ros.on("connection", function () {
        $("rosStatus").textContent = "Terhubung";
        $("trkStatus").textContent = "Connected";
        $("trkMessage").textContent = "Koneksi ROS berhasil. Menunggu data posisi robot.";
      });

      ros.on("error", function () {
        $("rosStatus").textContent = "Error koneksi";
        $("trkStatus").textContent = "Connection Error";
      });

      ros.on("close", function () {
        $("rosStatus").textContent = "Koneksi terputus";
        $("trkStatus").textContent = "Disconnected";
      });

      // contoh subscribe pose robot
      var poseTopic = new ROSLIB.Topic({
        ros: ros,
        name: "/amcl_pose",
        messageType: "geometry_msgs/PoseWithCovarianceStamped"
      });

      poseTopic.subscribe(function (msg) {
        var x = msg.pose.pose.position.x.toFixed(2);
        var y = msg.pose.pose.position.y.toFixed(2);

        $("trkPos").textContent = "X: " + x + " m, Y: " + y + " m";
        $("trkStatus").textContent = "Robot aktif";

        // posisi visual dummy sederhana di map web
        // ini cuma indikator UI, bukan simulasi navigasi
        var px = 12 + (parseFloat(x) * 40);
        var py = 380 - (parseFloat(y) * 40);

        robotDot.style.left = px + "px";
        robotDot.style.top = py + "px";
        robotDot.style.bottom = "auto";
      });
    } catch (err) {
      $("rosStatus").textContent = "Gagal inisialisasi";
      $("trkStatus").textContent = "Error";
      console.error(err);
    }
  });

  $("newBtn").addEventListener("click", function () {
    AMR.store.remove("request");
    AMR.store.remove("selected");
    window.location.href = "shop.html";
  });
})();