//region  activity

function AddActivity() {

    $.ajax({
        type: "Get",
        url: '../../Admin/Activity/Insert',
        contentType: "application/text; charset=utf-8",
        dataType: "text",
        async: false,
        success: function (data) {
            $('.modal-body').html(data);
            $('#myform').data('validator', null);
            $.validator.unobtrusive.parse('#myform');
            $("#myModal").modal("show");

        },
        error: function (response1) {
            console.log(response1);
            showSiteContentRequestError(response1);
        }

    })

};
function Update(Id) {

    $.ajax({
        type: "Get",
        url: '../../Admin/Activity/update?ActivityId='+Id,
        contentType: "application/text; charset=utf-8",
        dataType: "text",
        async: false,
        success: function (data) {
            $('.modal-body').html(data);
            $('#myform').data('validator', null);
            $.validator.unobtrusive.parse('#myform');
            $("#myModal").modal("show");

        },
        error: function (response1) {
            console.log(response1);
            showSiteContentRequestError(response1);
        }

    })

};

function showSiteContentRequestError(xhr) {
    const response = xhr.responseJSON;
    const message = response?.message || response?.Message || "بارگذاری محتوا انجام نشد؛ لطفاً دوباره تلاش کنید.";
    if (typeof Swal !== "undefined") {
        Swal.fire({ title: "خطا!", text: message, icon: "error", confirmButtonText: "باشه" });
    } else {
        alert(message);
    }
}

