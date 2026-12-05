from django.contrib import messages
from django.contrib.auth import login, logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import AuthenticationForm, UserCreationForm
from django.shortcuts import get_object_or_404, redirect, render

from .models import Order, Product, SoundProfile


def home(request):
    featured = Product.objects.filter(is_featured=True, is_coming_soon=False).first()
    active_products = Product.objects.filter(is_coming_soon=False).order_by("-is_featured", "-created_at")
    coming_soon = Product.objects.filter(is_coming_soon=True).order_by("-created_at")
    sounds = SoundProfile.objects.filter(is_active=True)
    return render(request, "store/home.html", {
        "featured": featured,
        "products": active_products,
        "coming_soon": coming_soon,
        "sounds": sounds,
    })


def product_detail(request, slug):
    product = get_object_or_404(Product, slug=slug)
    related = Product.objects.filter(is_coming_soon=False).exclude(id=product.id)[:3]
    return render(request, "store/product_detail.html", {
        "product": product,
        "related": related,
    })


def cart_view(request):
    return render(request, "store/cart.html")


def checkout_view(request):
    return render(request, "store/checkout.html")


def order_confirmation(request, order_id):
    order = get_object_or_404(Order, id=order_id)
    return render(request, "store/order_confirmation.html", {"order": order})


def hardware_studio(request):
    sounds = SoundProfile.objects.filter(is_active=True)
    return render(request, "store/hardware.html", {"sounds": sounds})


def signup_view(request):
    if request.user.is_authenticated:
        return redirect("profile")
    form = UserCreationForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        user = form.save()
        login(request, user)
        messages.success(request, "Welcome to REKKO!")
        return redirect("profile")
    return render(request, "store/signup.html", {"form": form})


def login_view(request):
    if request.user.is_authenticated:
        return redirect("profile")
    form = AuthenticationForm(request, data=request.POST or None)
    if request.method == "POST" and form.is_valid():
        login(request, form.get_user())
        return redirect("profile")
    return render(request, "store/login.html", {"form": form})


def logout_view(request):
    logout(request)
    return redirect("home")


@login_required
def profile_view(request):
    orders = Order.objects.filter(user=request.user).prefetch_related("items").order_by("-created_at")
    return render(request, "store/profile.html", {"orders": orders})
