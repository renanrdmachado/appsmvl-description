if( (LS.template == "category" || LS.template == "home" ) && window.location.search == "?homolog=true") {
    console.log('FAQ - ',LS.template);
    var store_id = LS.store.id; // Replace with actual store ID
    var category_id = LS.template == "category" ? LS.category.id : 0; // Replace with actual category ID
    var category_json = "https://appdescription.mvlco.com.br/api/public/descriptions/"+store_id+"/"+category_id;

    if( category_id ) {
      fetch(category_json)
      .then(response => response.json())
      .then(data => {

          if(!data.success) return;

          console.log(data);
          var description = data.data.html_content ; // Assuming the API returns an object with a 'description' property

          if( document.querySelector(".category-description") ) {
            document.querySelector(".category-description").remove();
          }
          var div = document.createElement("div");
          div.classList.add("category-description");

          var container = document.createElement("div");
          container.classList.add("container");

          div.append(container);

          document.querySelector(".category-body").append(div);
          document.querySelector(".category-body .category-description .container").innerHTML = description; // Replace with actual element ID
          MVLAPP.accordion();
      })
      .catch(error => console.error('Error fetching category description:', error));
    }

    var appmvl_faq_json = "https://appfaq.mvlco.com.br/api/public/faqs/"+store_id+"/category/"+category_id;
    var faqContainer = document.querySelector(".category-body");
    if( LS.template == "home" ) {
      appmvl_faq_json = "https://appfaq.mvlco.com.br/api/public/faqs/"+store_id+"/homepage";
      var lastContainer = document.querySelectorAll('[data-store="home-welcome-message"]').length-1;
      faqContainer = document.querySelectorAll('[data-store="home-welcome-message"]')[lastContainer];
      console.log("FAQ appmvl_faq_json:", appmvl_faq_json);
      console.log("FAQ container:", faqContainer);
    }

    fetch(appmvl_faq_json)
      .then(r => r.json())
      .then(data => {

        if (!data.questions) return;

        const ol = document.createElement("ol");

        ol.innerHTML = data.questions.map((q, i) => `
          <li value="${i + 1}">
            <div class="faq-question">
              <b>
                <strong style="white-space: pre-wrap">${q.question.trim()}</strong>
              </b>
              <i class="faq-icon">+</i>
            </div>
            <div class="faq-answer">
              <span style="white-space: pre-wrap">${q.answer.trim()}</span>
            </div>
          </li>
        `).join("");

        if( document.querySelector(".faq-accordion") ) {
          document.querySelector(".faq-accordion").remove();
        }
        const div = document.createElement("div");
        div.classList.add("faq-accordion");

        const container = document.createElement("div");
        container.classList.add("container");

        var h3 = document.createElement("h3");
        h3.innerHTML = `<span style="white-space: pre-wrap;">${data.title || "Perguntas Frequentes"}</span>`;

        container.appendChild(h3);
        container.appendChild(ol);
        div.appendChild(container);

        faqContainer.appendChild(div);

        // Accordion
        ol.querySelectorAll(".faq-question").forEach(q => {

          q.addEventListener("click", () => {

            const li = q.closest("li");
            const isOpen = li.classList.contains("open");

            ol.querySelectorAll("li.open").forEach(el => el.classList.remove("open"));

            if (!isOpen) li.classList.add("open");

          });

        });

        MVLAPP.accordion();

      })
      .catch(err => console.error("Error fetching category faq:", err));

window.MVLAPP = {
  accordion: function(){
    const style = document.createElement("style");
    style.textContent = `
      .faq-accordion ol {
        list-style: none;
        padding: 20px;
        margin: 0;
        background: rgba(0, 0, 0, .02);
        border: solid 1px rgba(0, 0, 0, .1);
        border-radius: 20px;
      }

      .faq-accordion li {
        overflow: hidden;
        margin-bottom: 0!important;
      }

      .faq-accordion .faq-question {
        display: flex;
        justify-content: space-between;
        align-items: center;
        cursor: pointer;
        padding: 14px 16px;
        gap: 12px;
        font-size: 110%;
      }

      .faq-accordion .faq-question:hover {
        opacity: .8;
      }

      .faq-accordion .faq-question b,
      .faq-accordion .faq-question strong {
        flex: 1;
      }

      .faq-accordion .faq-icon {
        font-style: normal;
        font-size: 20px;
        line-height: 1;
        transition: transform 0.3s ease;
        flex-shrink: 0;
        color: #555;
      }

      .faq-accordion li.open .faq-icon {
        transform: rotate(45deg);
      }

      .faq-accordion .faq-answer {
        max-height: 0;
        overflow: hidden;
        transition: max-height 0.35s ease, padding 0.3s ease;
        padding: 0 16px;
        opacity: .85;
      }

      .faq-accordion li.open .faq-answer {
        max-height: 500px;
        padding: 0 16px 14px;
      }
    `;
    document.head.appendChild(style);

    function initAccordion(ol) {
        ol.closest(".category-description")?.classList.add("faq-accordion");

        Array.from(ol.querySelectorAll("li")).forEach((li) => {
          const b = li.querySelector("b");
          const span = li.querySelector("span");
          if (!b || !span) return;

          // Wrap question
          const questionDiv = document.createElement("div");
          questionDiv.className = "faq-question";

          const icon = document.createElement("i");
          icon.className = "faq-icon";
          icon.textContent = "+";

          questionDiv.appendChild(b);
          questionDiv.appendChild(icon);

          // Wrap answer
          const answerDiv = document.createElement("div");
          answerDiv.className = "faq-answer";
          answerDiv.appendChild(span);

          // Remove <br> between b and span if present
          li.querySelectorAll("br").forEach((br) => br.remove());

          li.innerHTML = "";
          li.appendChild(questionDiv);
          li.appendChild(answerDiv);

          questionDiv.addEventListener("click", () => {
            const isOpen = li.classList.contains("open");

            // Close all
            Array.from(ol.querySelectorAll("li.open")).forEach((openLi) => {
              openLi.classList.remove("open");
            });

            if (!isOpen) li.classList.add("open");
          });
        });
      }

      function scanHeadings() {
        const containers = document.querySelectorAll(".category-description");

        containers.forEach((container) => {
          const headings = container.querySelectorAll("h3");

          headings.forEach((h3) => {
            const text = h3.textContent.trim().toLowerCase();
            if (text === "perguntas frequentes" || text === "faq") {
              let next = h3.nextElementSibling;
              while (next) {
                if (next.tagName === "OL") {
                  initAccordion(next);
                  break;
                }
                next = next.nextElementSibling;
              }
            }
          });
        });
      }

      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", scanHeadings);
      } else {
        scanHeadings();
      }
  }
}


}
