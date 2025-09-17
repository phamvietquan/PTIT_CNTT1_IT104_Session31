import MDEditor from "@uiw/react-md-editor";
import { Button, Modal } from "antd";
import axios from "axios";
import { useEffect, useState } from "react";

interface Posts {
  id: number;
  title: string;
  image: string;
  content?: string;
  datePosted: string;
  status: boolean;
}

export default function ArticleManagement() {
  const [posts, setPosts] = useState<Posts[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentPostId, setCurrentPostId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [image, setImage] = useState("");
  const [value, setValue] = useState<string>("");

  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    type: "block" | "continue" | "delete" | null;
  }>({ open: false, type: null });

  const [warning, setWarning] = useState<string>("");

  const getPosts = async () => {
    try {
      const res = await axios.get("http://localhost:8080/posts");
      setPosts(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getPosts();
  }, []);

  const openAddForm = () => {
    setIsEditing(false);
    setCurrentPostId(null);
    setTitle("");
    setImage("");
    setValue("");
    setIsFormOpen(true);
  };

  const openEditForm = (post: Posts) => {
    setIsEditing(true);
    setCurrentPostId(post.id);
    setTitle(post.title);
    setImage(post.image);
    setValue(post.content || "");
    setIsFormOpen(true);
  };

  const handleSubmit = async () => {
    if (!title.trim() || !image.trim() || !value.trim()) {
      setWarning("Tên bài viết, hình ảnh và nội dung không được để trống");
      return;
    }

    try {
      const res = await axios.get("http://localhost:8080/posts");
      const isExist = res.data.some(
        (p: Posts) => p.title === title && p.id !== currentPostId
      );
      if (isExist) {
        setWarning("Tên bài viết không được phép trùng");
        return;
      }

      if (isEditing && currentPostId !== null) {
        await axios.put(`http://localhost:8080/posts/${currentPostId}`, {
          title,
          image,
          content: value,
          status: true,
          datePosted: new Date().toLocaleDateString("vi-VN"),
        });
      } else {
        await axios.post("http://localhost:8080/posts", {
          title,
          image,
          content: value,
          status: true,
          datePosted: new Date().toLocaleDateString("vi-VN"),
        });
      }

      setIsFormOpen(false);
      getPosts();
    } catch (error) {
      console.error("Lỗi khi lưu bài viết:", error);
    }
  };

  const handleConfirm = async () => {
    if (currentPostId === null) return;
    try {
      if (confirmModal.type === "block") {
        await axios.patch(`http://localhost:8080/posts/${currentPostId}`, {
          status: false,
        });
      }
      if (confirmModal.type === "continue") {
        await axios.patch(`http://localhost:8080/posts/${currentPostId}`, {
          status: true,
        });
      }
      if (confirmModal.type === "delete") {
        await axios.delete(`http://localhost:8080/posts/${currentPostId}`);
      }
      getPosts();
    } catch (error) {
      console.error(error);
    }
    setConfirmModal({ open: false, type: null });
    setCurrentPostId(null);
  };

  const [searchKeyword, setSearchKeyword] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async (keyword: string) => {
    setSearchKeyword(keyword);
    if (!keyword.trim()) {
      setIsSearching(false);
      getPosts();
      return;
    }
    try {
      setIsSearching(true);
      const res = await axios.get(
        `http://localhost:8080/posts?title_like=${encodeURIComponent(keyword)}`
      );
      setPosts(res.data);
    } catch (error) {
      console.error("Lỗi khi tìm kiếm:", error);
    }
  };

  const [filterStatus, setFilterStatus] = useState("all");

  const handleFilter = async (status: string) => {
    setFilterStatus(status);
    try {
      if (status === "all") {
        getPosts();
      } else {
        const res = await axios.get(
          `http://localhost:8080/posts?status=${status === "published"}`
        );
        setPosts(res.data);
      }
    } catch (error) {
      console.error("Lỗi khi lọc:", error);
    }
  };

  return (
    <div className="flex justify-center">
      <div className="w-[80%] pt-[100px]">
        <header className="flex justify-between ">
          <div className="flex gap-3.5">
            <input
              type="text"
              placeholder="Nhập từ khóa tìm kiếm"
              className="border w-[280px] rounded-[5px] border-[#aeaeae] p-2 h-[30px]"
              value={searchKeyword}
              onChange={(e) => handleSearch(e.target.value)}
            />
            <select
              className="border rounded-[5px] p-1 h-[35px]"
              value={filterStatus}
              onChange={(e) => handleFilter(e.target.value)}
            >
              <option value="all">Tất cả</option>
              <option value="published">Đã xuất bản</option>
              <option value="blocked">Ngừng xuất bản</option>
            </select>
          </div>
          <Button type="primary" onClick={openAddForm}>
            Thêm mới bài viết
          </Button>
        </header>

        <Modal
          open={isFormOpen}
          onOk={handleSubmit}
          onCancel={() => setIsFormOpen(false)}
          okText={isEditing ? "Cập nhật" : "Xuất bản"}
          cancelText="Hủy"
        >
          <h2 className="text-3xl font-medium">
            {isEditing ? "Cập nhật bài viết" : "Thêm mới bài viết"}
          </h2>
          <br />
          <form>
            <label htmlFor="postName" className="font-medium">
              Tên bài viết
            </label>
            <input
              type="text"
              id="postName"
              className="border w-[100%] rounded-[5px] p-3 border-[#aeaeae] h-[35px] mt-3 mb-3"
              onChange={(e) => setTitle(e.target.value)}
              value={title}
            />
            <label htmlFor="image" className="font-medium">
              Hình ảnh
            </label>
            <input
              type="text"
              id="image"
              className="border w-[100%] rounded-[5px] p-3 border-[#aeaeae] h-[35px] mt-3 mb-3"
              value={image}
              onChange={(e) => setImage(e.target.value)}
            />
            <label htmlFor="content" className="font-medium">
              Nội dung
            </label>
            <MDEditor
              value={value}
              onChange={(val) => setValue(val || "")}
              textareaProps={{ placeholder: "Nhập nội dung" }}
            />
          </form>
        </Modal>

        <Modal
          open={!!warning}
          onOk={() => setWarning("")}
          okText="Đóng"
          cancelButtonProps={{ style: { display: "none" } }}
        >
          <p className=" p-3 text-[16px] font-small">⚠️ {warning}</p>
        </Modal>

        <main className="mt-3">
          <table className="border-collapse border border-[#aeaeae] w-[100%]">
            <thead>
              <tr className="h-[50px] bg-[#f5f5f5]">
                <th className="border">STT</th>
                <th className="border">Tiêu đề</th>
                <th className="border">Hình ảnh</th>
                <th className="border">Ngày viết</th>
                <th className="border">Trạng thái</th>
                <th className="border">Chức năng</th>
              </tr>
            </thead>
            <tbody>
              {posts.length > 0 ? (
                posts.map((p, idx) => (
                  <tr className="h-[80px]" key={p.id}>
                    <td className="border text-center">{idx + 1}</td>
                    <td className="border text-center">{p.title}</td>
                    <td className="border text-center">
                      <div className="flex justify-center">
                        <img
                          src={p.image}
                          className="size-[60px] object-cover rounded-full"
                        />
                      </div>
                    </td>
                    <td className="border text-center">{p.datePosted}</td>
                    <td className="border text-center">
                      <div className="flex justify-center">
                        <div
                          className={
                            p.status
                              ? "text-[#0cc54a] border border-[#9accab] bg-[#f6ffed] w-[60%] p-1 rounded-[5px]"
                              : "text-[#c50c0c] border border-[#cc9a9a] bg-[#ffeded] w-[60%] p-1 rounded-[5px]"
                          }
                        >
                          {p.status ? "Đã xuất bản" : "Ngừng xuất bản"}
                        </div>
                      </div>
                    </td>
                    <td className="border text-center">
                      <div className="flex justify-evenly">
                        {p.status ? (
                          <button
                            onClick={() => {
                              setCurrentPostId(p.id);
                              setConfirmModal({ open: true, type: "block" });
                            }}
                            className="border rounded-[3px] h-[35px] w-[23%] bg-[#faad14] text-white"
                          >
                            Chặn
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setCurrentPostId(p.id);
                              setConfirmModal({ open: true, type: "continue" });
                            }}
                            className="border rounded-[3px] h-[35px] w-[23%] bg-[#14d4fa] text-white"
                          >
                            Xuất
                          </button>
                        )}
                        <button
                          onClick={() => openEditForm(p)}
                          className="border rounded-[3px] h-[35px] w-[23%] border-[#f7d39d] bg-[#fff7e6] text-[#ffa825]"
                        >
                          Sửa
                        </button>
                        <button
                          onClick={() => {
                            setCurrentPostId(p.id);
                            setConfirmModal({ open: true, type: "delete" });
                          }}
                          className="border rounded-[3px] h-[35px] w-[23%] border-[#f79d9d] bg-[#ffe6e6] text-[#ff2525]"
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-5 text-gray-500">
                    Không có kết quả tìm kiếm
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </main>

        <Modal
          title="Xác nhận"
          open={confirmModal.open}
          onOk={handleConfirm}
          onCancel={() => setConfirmModal({ open: false, type: null })}
          okText="Xác nhận"
          cancelText="Hủy"
        >
          {confirmModal.type === "block" && (
            <p>⚠️ Bạn có chắc chắn muốn ngừng xuất bản bài viết ?</p>
          )}
          {confirmModal.type === "continue" && (
            <p>📝 Bạn có chắc chắn muốn xuất bản bài viết ?</p>
          )}
          {confirmModal.type === "delete" && (
            <p>🗑️ Bạn có chắc chắn muốn xóa bài viết này ?</p>
          )}
        </Modal>
      </div>
    </div>
  );
}
