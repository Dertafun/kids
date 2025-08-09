
        // Массив для хранения товаров в корзине
        let cartItems = [];

        // Анимация появления элементов при прокрутке
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate');
                }
            });
        }, observerOptions);

        document.querySelectorAll('.animate').forEach(el => {
            observer.observe(el);
        });

        // Фильтрация товаров
        const filterButtons = document.querySelectorAll('.filter-btn');
        const productCards = document.querySelectorAll('.product-card');

        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                const filter = button.dataset.filter;
                
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                productCards.forEach(card => {
                    if (filter === 'all' || card.dataset.category === filter) {
                        card.style.display = 'flex';
                        setTimeout(() => card.classList.add('animate'), 10);
                    } else {
                        card.style.display = 'none';
                        card.classList.remove('animate');
                    }
                });
            });
        });

        // Фильтрация по категориям
        const categoryCards = document.querySelectorAll('.category-card');
        categoryCards.forEach(card => {
            card.addEventListener('click', () => {
                const category = card.dataset.category;
                const filterBtn = document.querySelector(`[data-filter="${category}"]`);
                if (filterBtn) {
                    filterBtn.click();
                    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
                }
            });
        });

        // Функция открытия корзины
        document.querySelector('.cart-btn').addEventListener('click', () => {
            document.getElementById('cartPage').classList.add('show');
            renderCart();
        });

        // Функция закрытия корзины
        function closeCart() {
            document.getElementById('cartPage').classList.remove('show');
        }

        // Функция добавления товара в корзину
        function addToCart(productName, productPrice, productImage) {
            const existingItem = cartItems.find(item => item.name === productName);
            
            if (existingItem) {
                existingItem.quantity++;
            } else {
                cartItems.push({
                    name: productName,
                    price: productPrice,
                    image: productImage,
                    quantity: 1
                });
            }
            
            updateCartCount();
            showNotification('Товар добавлен в корзину!');
        }

        // Обновление счетчика корзины
        function updateCartCount() {
            const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);
            document.querySelector('.cart-count').textContent = count;
        }

        // Отображение корзины
        function renderCart() {
            const cartItemsContainer = document.getElementById('cartItems');
            const cartEmpty = document.getElementById('cartEmpty');
            const cartSummary = document.getElementById('cartSummary');
            
            if (cartItems.length === 0) {
                cartItemsContainer.style.display = 'none';
                cartEmpty.style.display = 'block';
                cartSummary.style.display = 'none';
            } else {
                cartItemsContainer.style.display = 'block';
                cartEmpty.style.display = 'none';
                cartSummary.style.display = 'block';
                
                cartItemsContainer.innerHTML = cartItems.map(item => `
                    <div class="cart-item">
                        <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                        <div class="cart-item-info">
                            <div>
                                <div class="cart-item-name">${item.name}</div>
                                <div class="cart-item-price">${item.price} руб.</div>
                            </div>
                            <div class="cart-item-controls">
                                <div class="quantity-controls">
                                    <button class="quantity-btn" onclick="updateQuantity('${item.name}', -1)">-</button>
                                    <span class="quantity">${item.quantity}</span>
                                    <button class="quantity-btn" onclick="updateQuantity('${item.name}', 1)">+</button>
                                </div>
                                <button class="remove-item" onclick="removeItem('${item.name}')">
                                    <i class="fas fa-trash"></i> Удалить
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('');
                
                updateCartSummary();
            }
        }

        // Обновление количества товара
        function updateQuantity(productName, change) {
            const item = cartItems.find(item => item.name === productName);
            if (item) {
                item.quantity += change;
                if (item.quantity <= 0) {
                    removeItem(productName);
                } else {
                    updateCartCount();
                    renderCart();
                }
            }
        }

        // Удаление товара
        function removeItem(productName) {
            cartItems = cartItems.filter(item => item.name !== productName);
            updateCartCount();
            renderCart();
            showNotification('Товар удален из корзины');
        }

        // Обновление итоговой суммы
        function updateCartSummary() {
            const subtotal = cartItems.reduce((sum, item) => {
                const price = parseInt(item.price.replace(/\D/g, ''));
                return sum + (price * item.quantity);
            }, 0);
            
            document.getElementById('subtotal').textContent = `${subtotal} руб.`;
            document.getElementById('total').textContent = `${subtotal} руб.`;
        }

        // Изменение обработчика кнопок "В корзину"
        document.querySelectorAll('.add-to-cart').forEach(button => {
            button.addEventListener('click', function() {
                const productCard = this.closest('.product-card');
                const productName = productCard.querySelector('.product-name').textContent;
                const productPrice = productCard.querySelector('.product-price').textContent;
                const productImage = productCard.querySelector('.product-image').src;
                
                addToCart(productName, productPrice, productImage);
                
                // Анимация кнопки
                this.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    this.style.transform = 'scale(1)';
                }, 200);
            });
        });

        // Оформление заказа
        document.querySelector('.checkout-btn').addEventListener('click', () => {
            if (cartItems.length > 0) {
                showNotification('Спасибо за заказ! Мы свяжемся с вами в ближайшее время.');
                cartItems = [];
                updateCartCount();
                renderCart();
                setTimeout(closeCart, 2000);
            }
        });

        // Закрытие корзины при клике вне её
        document.getElementById('cartPage').addEventListener('click', (e) => {
            if (e.target.id === 'cartPage') {
                closeCart();
            }
        });

        // Поиск
        const searchInput = document.querySelector('.search-box input');
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            
            productCards.forEach(card => {
                const productName = card.querySelector('.product-name').textContent.toLowerCase();
                if (productName.includes(searchTerm)) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        });

        // Подписка на рассылку
        function subscribe(event) {
            event.preventDefault();
            const email = event.target.querySelector('input[type="email"]').value;
            
            // Показываем уведомление
            showNotification('Спасибо за подписку!');
            
            // Очищаем форму
            event.target.reset();
        }

        // Показ уведомлений
        function showNotification(message) {
            const notification = document.getElementById('notification');
            notification.textContent = message;
            notification.classList.add('show');
            setTimeout(() => {
                notification.classList.remove('show');
                notification.textContent = 'Товар добавлен в корзину!';
            }, 3000);
        }

        // Плавная прокрутка к секциям
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
 
