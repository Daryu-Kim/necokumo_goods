import { createApp } from "vue";
import App from "./App.vue";
import "./registerServiceWorker";
import router from "./router";
import { quillEditor as QuillEditor } from "vue3-quill";
import "quill/dist/quill.snow.css";

createApp(App).use(router).use(QuillEditor).mount("#app");
