
document.addEventListener("DOMContentLoaded", function () {
    // Lấy tất cả liên kết trong Navbar
    const links = document.querySelectorAll(".public-nav-menu a");

    // Hàm cập nhật trạng thái active
    function updateActiveLink() {
        // Lấy đường dẫn và hash của trang hiện tại
        const currentPath = window.location.pathname;
        const currentHash = window.location.hash;

        // Lấy tên file HTML hiện tại
        const currentPage = currentPath.split("/").pop();

        // Duyệt qua từng liên kết trong Navbar
        for (let i = 0; i < links.length; i++) {
            const link = links[i];

            // Xóa trạng thái active cũ
            link.classList.remove("active");
            link.removeAttribute("aria-current");

            // Kiểm tra trang đăng ký khóa học
            if (currentPage === "course-register.html") {
                if (link.hash === "#courses") {
                    link.classList.add("active");
                    link.setAttribute("aria-current", "page");
                }
            } else {
                // Kiểm tra liên kết có khớp trang hiện tại không
                if (
                    link.pathname === currentPath &&
                    link.hash === currentHash
                ) {
                    link.classList.add("active");
                    link.setAttribute("aria-current", "page");
                }
            }
        }
    }

    // Cập nhật khi trang web được tải
    updateActiveLink();

    // Cập nhật khi hash trên URL thay đổi
    window.addEventListener("hashchange", updateActiveLink);
});
