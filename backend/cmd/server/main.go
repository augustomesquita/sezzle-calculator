// Command server is the composition root for the calculator microservice: it
// wires the domain (calc) to the transport (api) and runs an HTTP server with
// graceful shutdown.
package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"calculator/internal/api"
	"calculator/internal/calc"
)

func main() {
	addr := serverAddr()

	calculator := calc.NewCalculator(calc.DefaultRegistry())
	handler := api.NewHandler(calculator)
	router := api.NewRouter(handler)

	server := &http.Server{
		Addr:              addr,
		Handler:           router,
		ReadHeaderTimeout: 5 * time.Second,
	}

	go func() {
		log.Printf("calculator API listening on %s", addr)
		if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("server error: %v", err)
		}
	}()

	// Block until an interrupt/termination signal, then drain in-flight requests.
	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM)
	<-stop

	log.Println("shutting down...")
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := server.Shutdown(ctx); err != nil {
		log.Printf("graceful shutdown failed: %v", err)
	}
}

// serverAddr resolves the listen address from PORT (preferred) or ADDR, with a
// sensible default so it runs with zero configuration.
func serverAddr() string {
	if port := os.Getenv("PORT"); port != "" {
		return ":" + port
	}
	if addr := os.Getenv("ADDR"); addr != "" {
		return addr
	}
	return ":8000"
}
