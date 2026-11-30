CXX ?= g++
CXXFLAGS ?= -Wall -Wextra -std=c++17 -O2
ASAN_FLAGS = -fsanitize=address -fsanitize=undefined -g -O1 -fno-omit-frame-pointer

TARGET = parser
TARGET_ASAN = parser_asan

all: $(TARGET)

$(TARGET): parser.cpp
	$(CXX) $(CXXFLAGS) -o $(TARGET) parser.cpp

asan: parser.cpp
	$(CXX) $(CXXFLAGS) $(ASAN_FLAGS) -o $(TARGET_ASAN) parser.cpp

test: $(TARGET)
	@echo "Running standard build..."
	./$(TARGET)

test-asan: asan
	@echo "Running AddressSanitizer build (expected to detect heap-buffer-overflow)..."
	./$(TARGET_ASAN)

clean:
	rm -f $(TARGET) $(TARGET_ASAN) *.o

.PHONY: all asan test test-asan clean
