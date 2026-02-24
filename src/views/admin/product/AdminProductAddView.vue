<template>
  <div class="admin-product-add">
    <h2>{{ route.query.id ? "상품 수정하기" : "상품 등록하기" }}</h2>
    <div class="add-box">
      <h3>최소 구매 등급</h3>
      <div>
        <select v-model="viewMinUserGrade">
          <option value="N1">N1 - 아이언</option>
          <option value="N2">N2 - 브론즈</option>
          <option value="N3">N3 - 실버</option>
          <option value="N4">N4 - 골드</option>
          <option value="N5">N5 - 플래티넘</option>
          <option value="N6">N6 - 에메랄드</option>
          <option value="N7">N7 - 다이아몬드</option>
          <option value="N8">N8 - 마스터</option>
          <option value="N9">N9 - 그랜드마스터</option>
          <option value="N10">N10 - 챌린저</option>
        </select>
      </div>
    </div>
    <div class="add-box">
      <h3>추천 상품 여부</h3>
      <div>
        <input type="checkbox" class="recommend" v-model="isRecommend" />
      </div>
    </div>
    <div class="category-box">
      <h3>카테고리 설정</h3>
      <p>{{ selectedCategory }}</p>
      <div>
        <div>
          <h4>대분류</h4>
          <div>
            <div v-for="(item, index) in category0List" :key="index">
              <input
                :value="item"
                :id="item.categoryId"
                type="radio"
                name="0"
                v-model="category0Select"
                @change="changeCategory0"
                :disabled="isBusy"
              />
              <label :for="item.categoryId">{{ item.categoryName }}</label>
            </div>
          </div>
        </div>
        <div>
          <h4>중분류</h4>
          <div>
            <div v-for="(item, index) in category1List" :key="index">
              <input
                :value="item"
                :id="item.categoryId"
                type="radio"
                name="1"
                v-model="category1Select"
                @change="changeCategory1"
                :disabled="isBusy"
              />
              <label :for="item.categoryId">{{ item.categoryName }}</label>
            </div>
          </div>
        </div>
        <div>
          <h4>소분류</h4>
          <div>
            <div v-for="(item, index) in category2List" :key="index">
              <input
                :value="item"
                :id="item.categoryId"
                type="radio"
                name="2"
                v-model="category2Select"
                :disabled="isBusy"
              />
              <label :for="item.categoryId">{{ item.categoryName }}</label>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="add-box">
      <h3>엑셀 정보</h3>
      <div>
        <h4>엑셀 복사 내용</h4>
        <div>
          <input type="text" v-model="excelContent" />
          <div>
            <button @click="generateExcelContent" :disabled="isBusy">
              자동 완성
            </button>
          </div>
        </div>
      </div>
    </div>
    <div class="add-box">
      <h3>기본 정보</h3>
      <div>
        <h4>상품명</h4>
        <input
          type="text"
          v-model="productName"
          placeholder="예시) 긱베이프 피크 입호흡 전자담배 기기"
        />
      </div>
      <div>
        <h4>상품 상세설명</h4>
        <div>
          <quill-editor
            :value="productDetail"
            @ready="onEditorReady"
            @change="onEditorChange"
          ></quill-editor>
        </div>
      </div>
    </div>
    <div class="add-box">
      <h3>판매 정보</h3>
      <div>
        <h4>소비자가</h4>
        <input
          type="number"
          v-model="productOriginPrice"
          placeholder="예시) 35,000"
        />
        <span>원</span>
      </div>
      <div>
        <h4>카드판매가</h4>
        <input
          type="number"
          v-model="productSellPrice"
          placeholder="예시) 19,800"
        />
        <span>원</span>
      </div>
      <div>
        <h4>매입가</h4>
        <input
          type="number"
          v-model="productBuyPrice"
          placeholder="예시) 9,900"
        />
        <span>원</span>
      </div>
      <div>
        <h4>매입 운송비</h4>
        <input
          type="number"
          v-model="productBuyDeliveryPrice"
          placeholder="예시) 3,000"
        />
        <span>원</span>
      </div>
    </div>
    <div class="option-box">
      <h3>옵션 / 재고 설정</h3>
      <table v-if="optionList.length > 0">
        <thead>
          <tr>
            <th>품목코드</th>
            <th>품목명</th>
            <th>재고</th>
            <th>삭제</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in optionList" :key="index">
            <td>{{ item.optionCode }}</td>
            <td>
              <input type="text" v-model="item.optionName" />
            </td>
            <td>
              <input
                type="number"
                v-model.number="optionList[index].optionStock"
                min="0"
                @input="onOptionStockInput(index)"
              />
              <span>개</span>
            </td>
            <td>
              <button @click="removeOption(index)">
                <Icon size="24" color="#ff0000">
                  <Trash />
                </Icon>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      <button @click="addOption">옵션 추가</button>
    </div>
    <div class="image-box">
      <h3>이미지 정보</h3>
      <div>
        <h4>썸네일 URL</h4>
        <input
          type="text"
          v-model="productThumbnail"
          placeholder="예시) https://picsum.photos/200"
        />
      </div>
    </div>
    <div class="button-box">
      <button @click="addProduct" :disabled="isBusy">
        {{ route.query.id ? "상품 수정하기" : "상품 등록하기" }}
      </button>
    </div>
  </div>
</template>

<script setup>
import {
  getDocs,
  collection,
  where,
  query,
  doc,
  setDoc,
  Timestamp,
  getDoc,
  updateDoc,
} from "firebase/firestore";
import { onMounted, ref, computed } from "vue";
import { db, storage } from "@/lib/firebase";
import { generateUUIDFromSeed } from "@/lib/utils";
import { uploadImageByUrl } from "@/lib/imgbb";
import router from "@/router";
import { useRoute } from "vue-router";
import { getUserId } from "@/lib/auth";
import { Icon } from "@vicons/utils";
import { Trash } from "@vicons/ionicons5";
import { ref as SRef, uploadString, getDownloadURL } from "firebase/storage";

const isBusy = ref(false);

const productOriginData = ref({});
const route = useRoute();

const viewMinUserGrade = ref("N1");
const isRecommend = ref(false);

const excelContent = ref("");
const productName = ref("");
const productDetail = ref("");
const productOriginPrice = ref(0);
const productSellPrice = ref(0);
const productBuyPrice = ref(0);
const productBuyDeliveryPrice = ref(3000);

const category0List = ref([]);
const category1List = ref([]);
const category2List = ref([]);

const category0Select = ref(null);
const category1Select = ref(null);
const category2Select = ref(null);

const editorInstance = ref(null);

const selectedCategory = computed(() => {
  if (category0Select.value && category1Select.value && category2Select.value) {
    return `선택한 카테고리: ${category0Select.value.categoryName} > ${category1Select.value.categoryName} > ${category2Select.value.categoryName}`;
  } else if (category0Select.value && category1Select.value) {
    return `선택한 카테고리: ${category0Select.value.categoryName} > ${category1Select.value.categoryName}`;
  } else if (category0Select.value) {
    return `선택한 카테고리: ${category0Select.value.categoryName}`;
  } else {
    return "";
  }
});

const optionList = ref([]);

const productThumbnail = ref("");

const conditionProductAdd = computed(() => {
  return (
    productName.value &&
    typeof productName.value === "string" &&
    productOriginPrice.value > 0 &&
    productSellPrice.value > 0 &&
    productBuyPrice.value > 0 &&
    productBuyDeliveryPrice.value > 0 &&
    category0Select.value &&
    optionList.value.length > 0 &&
    productThumbnail.value
  );
});

const onOptionStockInput = (index) => {
  // 음수 방지, 정수 보정 등 추가 검증 원하면 여기서 처리
  const val = Number(optionList.value[index].optionStock) || 0;
  optionList.value[index].optionStock = Math.max(0, Math.floor(val));
};

const removeOption = (index) => {
  if (!optionList.value[index]) return;

  if (optionList.value.length <= 1) {
    alert("최소 1개 이상의 옵션이 있어야 합니다.");
    return;
  }

  if (confirm(`"${optionList.value[index].optionName}" 옵션을 삭제할까요?`)) {
    optionList.value.splice(index, 1);

    // 리스트 재정렬 (옵션코드 순서 다시 부여)
    optionList.value = optionList.value.map((item, idx) => ({
      ...item,
      optionCode: (idx + 1).toString().padStart(4, "0"),
    }));
  }
};

const generateExcelContent = () => {
  const data = excelContent.value.split(",");
  productName.value = data[0];
  productOriginPrice.value = parseInt(data[1]);
  productSellPrice.value = parseInt(data[2]);
  productBuyPrice.value = parseInt(data[3]);
};

const onEditorReady = (quill) => {
  editorInstance.value = quill;

  // 이미지 업로드 핸들러 재정의
  quill.getModule("toolbar").addHandler("image", () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.click();

    input.onchange = () => {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result;
        const range = quill.getSelection();
        quill.insertEmbed(range.index, "image", base64);
      };
      reader.readAsDataURL(file);
    };
  });
};

const onEditorChange = (data) => {
  productDetail.value = data.html;
  console.log(productDetail.value, data);
};

const processEditorImages = async (productId) => {
  let html = productDetail.value;

  // Base64 이미지 정규식
  const base64Regex = /<img[^>]+src="data:image\/[^">]+"[^>]*>/g;

  const matches = html.match(base64Regex);

  if (!matches) return html; // Base64 이미지 없으면 그대로 리턴

  for (let i = 0; i < matches.length; i++) {
    const imgTag = matches[i];
    const base64 = imgTag.match(/src="([^"]+)"/)[1];

    const storagePath = `product/${productId}/editor/${Date.now()}_${i}.png`;
    const storageRef = SRef(storage, storagePath);

    // Base64 → Storage 업로드
    await uploadString(storageRef, base64, "data_url");
    const downloadURL = await getDownloadURL(storageRef);

    // Base64 태그를 URL 태그로 치환
    const newImgTag = imgTag
      .replace(base64, downloadURL)
      .replace("<img", '<img style="width:100%;height:auto"');
    html = html.replace(imgTag, newImgTag);
  }

  return html;
};

const changeCategory0 = async () => {
  try {
    isBusy.value = true;
    console.log(category0Select.value);
    const categoryDatas = await getDocs(
      query(
        collection(db, "category"),
        where("categoryGrade", "==", 1),
        where("categoryParentId", "==", category0Select.value.categoryId)
      )
    );
    category1List.value = categoryDatas.docs.map((doc) => doc.data());
    category2List.value = [];
    console.log(category1List.value);
    isBusy.value = false;
  } catch (error) {
    console.error(error);
    isBusy.value = false;
  }
};

const changeCategory1 = async () => {
  try {
    isBusy.value = true;
    console.log(category1Select.value);
    const categoryDatas = await getDocs(
      query(
        collection(db, "category"),
        where("categoryGrade", "==", 2),
        where("categoryParentId", "==", category1Select.value.categoryId)
      )
    );
    category2List.value = categoryDatas.docs.map((doc) => doc.data());
    console.log(category2List.value);
    isBusy.value = false;
  } catch (error) {
    console.error(error);
    isBusy.value = false;
  }
};

const addOption = () => {
  const newOption = {
    optionCode: (optionList.value.length + 1).toString().padStart(4, "0"),
    optionName: "",
    optionStock: 0,
  };
  optionList.value.push(newOption);
};

const addProduct = async () => {
  try {
    isBusy.value = true;
    if (!conditionProductAdd.value) {
      alert("모든 항목을 채워주세요.");
      isBusy.value = false;
      return;
    }

    if (route.query.id) {
      // 상품 수정 로직
      const uuid = route.query.id;
      let updateData = {};
      console.log(productDetail.value);

      updateData.viewMinUserGrade = viewMinUserGrade.value;

      if (
        category0Select.value?.categoryId !==
          productOriginData.value.productCategory[0] ||
        category1Select.value?.categoryId !==
          productOriginData.value.productCategory[1] ||
        category2Select.value?.categoryId !==
          productOriginData.value.productCategory[2]
      ) {
        updateData.productCategory = [
          category0Select.value?.categoryId,
          category1Select.value?.categoryId,
          category2Select.value?.categoryId,
        ].filter((id) => id != null);
      }

      if (productName.value !== productOriginData.value.productName) {
        updateData.productName = productName.value;
      }

      const finalDetailHTML = await processEditorImages(uuid);

      updateData.productDetail = finalDetailHTML;

      const searchKeywords = [];

      const normalizeText = (txt) => {
        return txt
          .replace(/[^A-Za-z0-9가-힣]/g, " ") // 특수문자 제거 후 공백 처리
          .split(" ") // 공백 기준 분리
          .map((t) => t.trim()) // 앞뒤 공백 제거
          .filter((t) => t.length > 0); // 빈 문자열 제거
      };

      // 1️⃣ 상품명에서 키워드 추출
      searchKeywords.push(...normalizeText(productName.value));

      // 2️⃣ 옵션명 처리
      if (Array.isArray(optionList.value)) {
        optionList.value.forEach((opt) => {
          if (opt?.optionName) {
            searchKeywords.push(...normalizeText(opt.optionName));
          }
        });
      }

      console.log(optionList.value);

      // 3️⃣ 중복 제거
      const finalKeywords = [...new Set(searchKeywords)];
      updateData.productNameKeywords = finalKeywords;

      updateData.optionList = optionList.value;

      updateData.isRecommend = isRecommend.value;

      // const thumbnailURL = await uploadImageByUrl(
      //   "thumbnail",
      //   productThumbnail.value,
      //   uuid,
      //   0
      // );
      // if (
      //   productOriginData.value.productThumbnailUrl.originalUrl !==
      //   thumbnailURL.originalUrl
      // ) {
      //   updateData.productThumbnailUrl = thumbnailURL;
      // }

      updateData.updatedAt = Timestamp.fromDate(new Date());

      await updateDoc(doc(db, "product", uuid), updateData);
      alert("상품이 성공적으로 수정되었습니다.");
    } else {
      // 상품 신규 등록 로직
      const uid = getUserId();
      const uuid = await generateUUIDFromSeed(productName.value);

      const thumbnailURL = await uploadImageByUrl(
        "thumbnail",
        productThumbnail.value,
        uuid,
        0
      );
      const finalDetailHTML = await processEditorImages(uuid);

      const category = [
        category0Select.value?.categoryId,
        category1Select.value?.categoryId,
        category2Select.value?.categoryId,
      ].filter((id) => id != null);

      const searchKeywords = [];

      const normalizeText = (txt) => {
        return txt
          .replace(/[^A-Za-z0-9가-힣]/g, " ") // 특수문자 제거 후 공백 처리
          .split(" ") // 공백 기준 분리
          .map((t) => t.trim()) // 앞뒤 공백 제거
          .filter((t) => t.length > 0); // 빈 문자열 제거
      };

      // 1️⃣ 상품명에서 키워드 추출
      searchKeywords.push(...normalizeText(productName.value));

      // 2️⃣ 옵션명 처리
      if (Array.isArray(optionList.value)) {
        optionList.value.forEach((opt) => {
          if (opt?.optionName) {
            searchKeywords.push(...normalizeText(opt.optionName));
          }
        });
      }

      // 3️⃣ 중복 제거
      const finalKeywords = [...new Set(searchKeywords)];

      const productData = {
        productId: uuid,
        productName: productName.value,
        productOriginPrice: productOriginPrice.value,
        productBankSellPrice:
          Math.floor((productSellPrice.value * 0.95) / 100) * 100,
        productSellPrice: productSellPrice.value,
        productBuyPrice: productBuyPrice.value,
        productBuyDeliveryPrice: productBuyDeliveryPrice.value,
        productCategory: category,
        optionList: optionList.value,
        productThumbnailUrl: thumbnailURL,
        productDetail: finalDetailHTML,
        productLikeCount: 0,
        productViewCount: 0,
        productNameKeywords: finalKeywords,
        createdBy: uid,
        createdAt: Timestamp.fromDate(new Date()),
        updatedAt: Timestamp.fromDate(new Date()),
        viewMinUserGrade: viewMinUserGrade.value,
        isRecommend: isRecommend.value,
        isActive: true,
        purchaseCount: 0,
        popularScore: 0,
      };

      await setDoc(doc(db, "product", uuid), productData);
      alert("상품이 성공적으로 등록되었습니다.");
    }
    isBusy.value = false;
    router.push("/admin/product/list");
  } catch (error) {
    console.error("Error adding product:", error);
    isBusy.value = false;
  }
};

onMounted(async () => {
  try {
    isBusy.value = true;
    const categoryDatas = await getDocs(
      query(collection(db, "category"), where("categoryGrade", "==", 0))
    );
    category0List.value = categoryDatas.docs.map((doc) => doc.data());
    if (route.query.id) {
      const originData = await (
        await getDoc(doc(db, "product", route.query.id))
      ).data();
      productOriginData.value = originData;

      // 기존 Product Data 매치
      viewMinUserGrade.value = originData.viewMinUserGrade;

      if (originData.productCategory[0]) {
        const category0Data = (
          await getDoc(doc(db, "category", originData.productCategory[0]))
        ).data();
        category0Select.value = category0Data;
      }

      if (originData.productCategory[1]) {
        const category1Data = (
          await getDoc(doc(db, "category", originData.productCategory[1]))
        ).data();
        category1Select.value = category1Data;
      }

      if (originData.productCategory[2]) {
        const category2Data = (
          await getDoc(doc(db, "category", originData.productCategory[2]))
        ).data();
        category2Select.value = category2Data;
      }

      await changeCategory0();
      await changeCategory1();

      productName.value = originData.productName;

      viewMinUserGrade.value = originData.viewMinUserGrade;
      isRecommend.value = originData.isRecommend;

      productDetail.value = originData.productDetail || "";

      productOriginPrice.value = originData.productOriginPrice;
      productSellPrice.value = originData.productSellPrice;
      productBuyPrice.value = originData.productBuyPrice;
      productBuyDeliveryPrice.value = originData.productBuyDeliveryPrice;
      optionList.value = originData.optionList;

      productThumbnail.value = originData.productThumbnailUrl.originalUrl;
    }
    isBusy.value = false;
  } catch (error) {
    console.error(error);
    isBusy.value = false;
  }
});
</script>

<style scoped lang="scss">
.admin-product-add {
  margin-top: 36px;

  > .add-box {
    margin-top: 24px;
    box-shadow: 8px 8px 16px rgba(0, 0, 0, 0.25);
    border-radius: 8px;
    padding: 24px;

    > div {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 16px;

      > h4 {
        width: 160px;
        border-right: 1px solid rgba(0, 0, 0, 0.25);
      }

      > input,
      textarea,
      select {
        flex: 1;
        padding: 8px 12px;
        border: none;
        border-radius: 4px;
        background-color: #efefef;
        font-size: 14px;

        ::placeholder {
          color: rgba(0, 0, 0, 0.6);
        }

        &:focus {
          outline: 2px solid #007bff;
        }
      }

      > input.recommend {
        flex: unset;
        width: 24px;
        height: 24px;
      }

      > span {
        font-size: 14px;
      }

      > div {
        flex: 1;
        > input,
        textarea {
          width: 100%;
          padding: 8px 12px;
          border: none;
          border-radius: 4px;
          background-color: #efefef;
          font-size: 14px;

          ::placeholder {
            color: rgba(0, 0, 0, 0.6);
          }

          &:focus {
            outline: 2px solid #007bff;
          }
        }

        > div {
          margin-top: 8px;
          display: flex;
          align-items: center;
          gap: 8px;

          > button {
            padding: 8px 12px;
            border: none;
            border-radius: 4px;
            background-color: #007bff;
            color: #fff;
            font-size: 14px;
            cursor: pointer;

            &:hover {
              background-color: #0069d9;
            }

            &:disabled {
              cursor: not-allowed;
              background-color: #efefef;
              color: rgba($color: #000000, $alpha: 0.5);
            }
          }
        }
      }
    }
  }

  > .category-box {
    margin-top: 24px;
    box-shadow: 8px 8px 16px rgba(0, 0, 0, 0.25);
    border-radius: 8px;
    padding: 24px;

    > p {
      margin-top: 16px;
      font-size: 14px;
      font-weight: 700;
      color: #007bff;
    }

    > div {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      margin-top: 16px;
      gap: 16px;

      > div {
        > div {
          border: 1px solid rgba(0, 0, 0, 0.25);
          height: 216px;
          border-radius: 8px;
          overflow-y: scroll;
          margin-top: 8px;
          padding: 8px 12px;

          > div {
            > input {
              display: none;
            }

            > label {
              cursor: pointer;
              font-size: 14px;
            }

            > input:checked + label {
              color: #007bff;
              font-weight: 700;
            }
          }
        }
      }
    }
  }

  > .option-box {
    margin-top: 24px;
    box-shadow: 8px 8px 16px rgba(0, 0, 0, 0.25);
    border-radius: 8px;
    padding: 24px;

    > table,
    th,
    td {
      border: 1px solid rgba(0, 0, 0, 0.1);
      border-collapse: collapse;
    }

    > table {
      width: 100%;
      margin-top: 16px;
      display: table;

      > thead {
        background-color: #efefef;
        > tr {
          display: flex;
          > th {
            padding: 8px;
            font-weight: 700;
            font-size: 14px;
          }

          > th:nth-child(1) {
            width: 96px;
          }
          > th:nth-child(2) {
            flex: 1;
          }
          > th:nth-child(3) {
            width: 192px;
          }
          > th:nth-child(4) {
            width: 64px;
          }
        }
      }

      > tbody {
        > tr {
          display: flex;
          align-items: center;
          > td {
            text-align: center;
            padding: 8px;
            font-size: 14px;
            height: 52px;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          > td:nth-child(1) {
            width: 96px;
          }
          > td:nth-child(2) {
            flex: 1;
          }
          > td:nth-child(3) {
            width: 192px;
          }
          > td:nth-child(4) {
            width: 64px;
            > button {
              border: none;
              background: none;
              cursor: pointer;
            }
          }

          > td {
            > input {
              width: 100%;
              padding: 8px 12px;
              border: none;
              border-radius: 4px;
              background-color: #efefef;
              font-size: 14px;

              ::placeholder {
                color: rgba(0, 0, 0, 0.6);
              }

              &:focus {
                outline: 2px solid #007bff;
              }
            }

            > span {
              margin-left: 8px;
            }
          }
        }
      }
    }

    > button {
      margin-top: 16px;
      border-radius: 4px;
      padding: 8px 16px;
      background-color: #007bff;
      border: none;
      color: #fff;
      font-weight: 700;
      font-size: 14px;
      cursor: pointer;
    }
  }

  > .image-box {
    margin-top: 24px;
    box-shadow: 8px 8px 16px rgba(0, 0, 0, 0.25);
    border-radius: 8px;
    padding: 24px;

    > div {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 16px;

      > h4 {
        width: 160px;
        border-right: 1px solid rgba(0, 0, 0, 0.25);
      }

      > input {
        flex: 1;
        padding: 8px 12px;
        border: none;
        border-radius: 4px;
        background-color: #efefef;
        font-size: 14px;

        ::placeholder {
          color: rgba(0, 0, 0, 0.6);
        }

        &:focus {
          outline: 2px solid #007bff;
        }
      }
    }
  }

  > .button-box {
    margin-top: 36px;
    display: flex;
    align-items: center;
    justify-content: center;

    > button {
      border-radius: 4px;
      padding: 12px 24px;
      background-color: #007bff;
      border: none;
      color: #fff;
      font-weight: 700;
      font-size: 16px;
      cursor: pointer;
    }
  }

  > dialog {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background-color: #fff;
    border-radius: 8px;
    width: 90%;
    height: 90%;
    max-width: 600px;
    box-shadow: 8px 8px 16px rgba(0, 0, 0, 0.25);

    &::backdrop {
      background: rgba(0, 0, 0, 0.5);
    }

    > header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 16px;
      position: sticky;
      top: 0;
      border-bottom: 1px solid rgba(0, 0, 0, 0.25);
      background: #efefef;

      > h2 {
        font-size: 18px;
      }

      > button {
        border: none;
        border-radius: 4px;
        padding: 4px 8px;
        background-color: #007bff;
        color: #fff;
        font-weight: 700;
        cursor: pointer;

        > span {
          font-size: 16px;
        }
      }
    }

    > main {
      > img {
        width: 100%;
      }
    }
  }
}
</style>
