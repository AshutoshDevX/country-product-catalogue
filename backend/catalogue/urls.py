from django.urls import path
from .views import (
    ProductListCreateView,
    ProductDetailView,
    MyCountryProductsView,
    PublicProductListView
)

urlpatterns = [
    path("", ProductListCreateView.as_view(), name="product_list_create"),
    path("my-country/", MyCountryProductsView.as_view(), name="my_country_products"),
    path("<int:pk>/", ProductDetailView.as_view(), name="product_detail"),
    path(
        "public/",
        PublicProductListView.as_view(),
        name="public_products"
    ),
]