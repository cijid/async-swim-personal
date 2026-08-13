(function () {
  const serverUrl = "http://127.0.0.1:3000";

  //TODO: build the swim command fetcher here
  const swimCommandFetcher = () => {
    fetch("http://127.0.0.1:3000")
      .then((res) => res.json())
      .then((data) => {
        if (data.command) {
          console.log("Received command:", data.command);
          SwimTeam.move(data.command);
        }
      })
      .catch((error) => {
        console.error("AJAX Polling error:", error);
      })
      .finally(() => {
        setTimeout(swimCommandFetcher, 1000);
      });
  };

  swimCommandFetcher();

  /////////////////////////////////////////////////////////////////////
  // The ajax file uploader is provided for your convenience!
  // Note: remember to fix the URL below.
  /////////////////////////////////////////////////////////////////////

  const ajaxFileUpload = (file) => {
    var formData = new FormData();
    formData.append("file", file);
    $.ajax({
      type: "POST",
      data: formData,
      url: "http://127.0.0.1:3000/media/background.jpg",
      cache: false,
      contentType: false,
      processData: false,
      success: () => {
        // reload the page
        window.location = window.location.href;
      },
    });
  };

  $("form").on("submit", function (e) {
    e.preventDefault();

    var form = $("form .file")[0];
    if (form.files.length === 0) {
      console.log("No file selected!");
      return;
    }

    var file = form.files[0];
    if (file.type !== "image/jpeg") {
      console.log("Not a jpg file!");
      return;
    }

    ajaxFileUpload(file);
  });
})();
